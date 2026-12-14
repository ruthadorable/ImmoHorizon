package com.immohorizon.propertymanagement.services;

import java.io.IOException;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.model.DeleteObjectRequest;

@Service
public class S3Service {

    private final S3Client s3Client;

    @Value("${aws.s3.bucket}")
    private String bucket;

    @Value("${aws.region}")
    private String region;

    public S3Service(S3Client s3Client) {
        this.s3Client = s3Client;
    }

    /**
     * Upload an image to S3 and return its object key.
     */
    public String uploadFile(MultipartFile file) throws IOException {

        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Image file is empty");
        }

        if (file.getSize() > 10 * 1024 * 1024) {
            throw new IllegalArgumentException(
                    "Maximum image size is 10 MB"
            );
        }

        String contentType = file.getContentType();

        if (contentType == null ||
                !contentType.matches("image/(jpeg|png|webp)")) {
            throw new IllegalArgumentException(
                    "Unsupported image format"
            );
        }

        String extension = switch (contentType) {
            case "image/jpeg" -> ".jpg";
            case "image/png" -> ".png";
            case "image/webp" -> ".webp";
            default -> throw new IllegalArgumentException(
                    "Unsupported image format"
            );
        };

        String key = "properties/" + UUID.randomUUID() + extension;

        PutObjectRequest request = PutObjectRequest.builder()
                .bucket(bucket)
                .key(key)
                .contentType(contentType)
                .build();

        s3Client.putObject(
                request,
                RequestBody.fromInputStream(
                        file.getInputStream(),
                        file.getSize()
                )
        );

        return key;
    }

    /**
     * Delete an image from S3 using its object key.
     */
    public void deleteFile(String imageKey) {

        if (imageKey == null ||
                !imageKey.startsWith("properties/")) {
            throw new IllegalArgumentException(
                    "Invalid image key"
            );
        }

        s3Client.deleteObject(
                DeleteObjectRequest.builder()
                        .bucket(bucket)
                        .key(imageKey)
                        .build()
        );
    }

    /**
     * Generate a direct S3 object URL.
     */
    public String generateDirectS3Url(String imageKey) {

        if (imageKey == null || imageKey.isBlank()) {
            throw new IllegalArgumentException(
                    "Image key cannot be empty"
            );
        }

        return String.format(
                "https://%s.s3.%s.amazonaws.com/%s",
                bucket,
                region,
                imageKey
        );
    }
}
