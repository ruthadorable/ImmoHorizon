package com.immohorizon.propertymanagement.services;

import com.immohorizon.propertymanagement.model.Bien;
import com.immohorizon.propertymanagement.model.Image;
import com.immohorizon.propertymanagement.repository.ImageRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import software.amazon.awssdk.core.ResponseInputStream;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.GetObjectRequest;
import software.amazon.awssdk.services.s3.model.GetObjectResponse;

@Slf4j
@Service
public class ImageService {


    private final S3Client s3Client;
    private final ImageRepository imageRepository;
    private final String bucket;



    public ImageService(
            S3Client s3Client,
            ImageRepository imageRepository,
            @org.springframework.beans.factory.annotation.Value(
                    "${aws.s3.bucket}"
            ) String bucket) {

        this.s3Client = s3Client;
        this.imageRepository = imageRepository;
        this.bucket = bucket;
    }

    public ResponseInputStream<GetObjectResponse> getImage(Long id) {

        Image image = imageRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Image not found")
                );

        String imageKey = image.getImageKey();

        if (imageKey == null || imageKey.isBlank()) {
            throw new RuntimeException("Invalid image key");
        }

        GetObjectRequest request = GetObjectRequest.builder()
                .bucket(bucket)
                .key(imageKey)
                .build();

        return s3Client.getObject(request);
    }





}
