package com.immohorizon.propertymanagement.repository;

import com.immohorizon.propertymanagement.model.Candidature;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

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

    @Query("""
    SELECT c
    FROM Candidature c
    WHERE c.user.idUser = :userId
    ORDER BY c.createdAt DESC
""")
    List<Candidature> findByUserIdOrderByCreatedAtDesc(
            @Param("userId") Long userId
    );

    @Query("""
    SELECT c
    FROM Candidature c
    WHERE c.idDossier = :id
      AND c.user.idUser = :userId
""")
    Optional<Candidature> findByIdDossierAndUserId(
            @Param("id") Long id,
            @Param("userId") Long userId
    );
}