
package com.immohorizon.propertymanagement.controller;

import com.immohorizon.propertymanagement.model.Image;
import com.immohorizon.propertymanagement.services.BienService;
import com.immohorizon.propertymanagement.services.S3Service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@Slf4j
@RestController
@RequestMapping("/api/images")
@CrossOrigin(origins = "${FRONTEND_URL}")
public class ImageController {

    private final S3Service s3Service;
    private final BienService bienService;

    public ImageController(
            S3Service s3Service,
            BienService bienService
    ) {
        this.s3Service = s3Service;
        this.bienService = bienService;
    }

    /**
     * Upload an image and associate it with a property.
     */
    @PostMapping(
            value = "/{id}/images",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    @PreAuthorize("hasAnyRole('ADMIN', 'EMPLOYEE')")
    public ResponseEntity<Image> uploadImage(
            @PathVariable Long id,
            @RequestParam("file") MultipartFile file
    ) throws Exception {

        if (file == null || file.isEmpty()) {
            return ResponseEntity.badRequest().build();
        }

        // Upload image to private S3 bucket
        String imageKey = s3Service.uploadFile(file);

        // Associate image with property.
        // BienService handles the database transaction and S3 cleanup.
        Image image = bienService.addImage(id, imageKey);

        // Return the permanent CloudFront URL
        image.setUrl(s3Service.generateDirectS3Url(imageKey));

        return ResponseEntity.ok(image);
    }
}
