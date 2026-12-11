package com.immohorizon.propertymanagement.repository;

import com.immohorizon.propertymanagement.dto.CandidatureStatusDTO;
import com.immohorizon.propertymanagement.Enum.StatutCandidature;
import com.immohorizon.propertymanagement.model.Candidature;
import org.springframework.data.jpa.repository.JpaRepository;



import java.util.List;

public interface CandidatureRepository extends JpaRepository<Candidature,Long> {
    boolean existsByUser_IdUserAndBien_IdBien(
            int idUser,
            long idBien
    );

    List<Candidature> findByUser_IdUser(int idUser);

    List<Candidature> findByStatut(StatutCandidature statut);

    List<Candidature> findByBien_IdBien(long idBien);

    List<Candidature> findAllByOrderByCreatedAtDesc();
}
