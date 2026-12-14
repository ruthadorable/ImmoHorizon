package com.immohorizon.propertymanagement.services;


import com.fasterxml.jackson.databind.JsonNode;
import com.immohorizon.propertymanagement.model.Bien;
import com.immohorizon.propertymanagement.model.Image;
import com.immohorizon.propertymanagement.repository.ImageRepository;
import lombok.RequiredArgsConstructor;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.model.DeleteObjectRequest;
import software.amazon.awssdk.core.sync.RequestBody;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.net.URI;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class OpenverseImageImporter {

    private static final int MAX_SIZE = 8 * 1024 * 1024;

    private final RestClient openverseRestClient;
    private final S3Client s3Client;
    private final ImageRepository imageRepository;

    @Value("${aws.s3.bucket}")
    private String bucket;

    public boolean importImage(JsonNode photo, Bien bien) {

        String identifier = photo.path("id").asText();

        if (identifier.isBlank()) {
            identifier = photo.path("identifier").asText();
        }

        if (identifier.isBlank()) {
            return false;
        }

        // Avoid duplicates
        if (imageRepository.existsBySourceIdentifier(identifier)) {
            return false;
        }

        String imageUrl = photo.path("url").asText();

        if (imageUrl.isBlank()) {
            return false;
        }

        String key = null;

        try {

            URI uri = URI.create(imageUrl);

            // Only download HTTPS resources
            if (!"https".equalsIgnoreCase(uri.getScheme())) {
                return false;
            }

            // Download image
            byte[] bytes = RestClient.create()
                    .get()
                    .uri(uri)
                    .retrieve()
                    .body(byte[].class);

            if (bytes == null ||
                    bytes.length == 0 ||
                    bytes.length > MAX_SIZE) {
                return false;
            }

            // Validate actual image content
            BufferedImage bufferedImage =
                    ImageIO.read(new ByteArrayInputStream(bytes));

            if (bufferedImage == null ||
                    bufferedImage.getWidth() < 300 ||
                    bufferedImage.getHeight() < 200) {
                return false;
            }

            // Detect supported image format
            boolean isPng =
                    bytes.length >= 8 &&
                            bytes[0] == (byte) 0x89 &&
                            bytes[1] == 0x50 &&
                            bytes[2] == 0x4E &&
                            bytes[3] == 0x47;

            boolean isJpeg =
                    bytes.length >= 3 &&
                            bytes[0] == (byte) 0xFF &&
                            bytes[1] == (byte) 0xD8 &&
                            bytes[2] == (byte) 0xFF;

            if (!isPng && !isJpeg) {
                return false;
            }

            String contentType =
                    isPng ? "image/png" : "image/jpeg";

            String extension =
                    isPng ? ".png" : ".jpg";

            key = "biens/openverse/"
                    + UUID.randomUUID()
                    + extension;

            // Upload to S3
            s3Client.putObject(
                    PutObjectRequest.builder()
                            .bucket(bucket)
                            .key(key)
                            .contentType(contentType)
                            .build(),
                    RequestBody.fromBytes(bytes)
            );

            // Save metadata in MySQL
            Image image = new Image();

            image.setImageKey(key);
            image.setBien(bien);

            image.setSourceIdentifier(identifier);
            image.setSourceProvider("OPENVERSE");

            image.setSourceTitle(
                    photo.path("title").asText("")
            );

            image.setCreator(
                    photo.path("creator").asText("")
            );

            image.setCreatorUrl(
                    photo.path("creator_url").asText("")
            );

            image.setLicense(
                    photo.path("license").asText("")
            );

            image.setLicenseVersion(
                    photo.path("license_version").asText("")
            );

            image.setLicenseUrl(
                    photo.path("license_url").asText("")
            );

            image.setSourcePageUrl(
                    photo.path("foreign_landing_url").asText("")
            );

            imageRepository.save(image);

            return true;

        } catch (Exception ex) {

            // Remove orphaned S3 object if DB persistence fails
            if (key != null) {
                try {
                    s3Client.deleteObject(
                            DeleteObjectRequest.builder()
                                    .bucket(bucket)
                                    .key(key)
                                    .build()
                    );
                } catch (Exception cleanupException) {
                    ex.addSuppressed(cleanupException);
                }
            }

            System.err.println(
                    "Image import failed: " +
                            identifier + " - " + ex.getMessage()
            );

            return false;
        }
    }
}
