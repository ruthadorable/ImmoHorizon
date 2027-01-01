package com.immohorizon.propertymanagement.repository;

import com.immohorizon.propertymanagement.model.Contrat;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ContratRepository extends JpaRepository<Contrat, Long> {

    List<Contrat> findByUser_IdUser(Long userId);

    List<Contrat> findByBien_IdBien(Long bienId);

    List<Contrat> findByUser_IdUserAndBien_IdBien(
            Long userId,
            Long bienId
    );
}