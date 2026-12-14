package com.immohorizon.propertymanagement.repository;

import com.immohorizon.propertymanagement.model.Candidature;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CandidatureRepository
        extends JpaRepository<Candidature, Long> {

    // Retrieve all applications belonging to a user
    List<Candidature> findByUser_IdUserOrderByCreatedAtDesc(
            Long userId
    );

    // Retrieve one application belonging to a specific user
    Optional<Candidature> findByIdDossierAndUser_IdUser(
            Long idDossier,
            Long userId
    );
}