package com.immohorizon.propertymanagement.repository;

import com.immohorizon.propertymanagement.model.Image;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ImageRepository
        extends JpaRepository<Image, Long> {

    boolean existsBySourceIdentifier(String sourceIdentifier);

    long countBySourceProvider(String sourceProvider);
}