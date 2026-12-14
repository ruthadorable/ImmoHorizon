package com.immohorizon.propertymanagement.dto;

import com.immohorizon.propertymanagement.Enum.StatutCandidature;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public record CandidatureResponseDTO(
        Long idDossier,
        Long bienId,
        String titreBien,
        String telephone,
        String situationProfessionnelle,
        BigDecimal revenusMensuels,
        Integer nombreOccupants,
        LocalDate dateEntreeSouhaitee,
        String message,
        StatutCandidature statut,
        LocalDateTime createdAt
) {
}