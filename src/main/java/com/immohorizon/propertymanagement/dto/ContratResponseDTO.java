package com.immohorizon.propertymanagement.dto;

import lombok.*;

import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ContratResponseDTO {

    private Long idContrat;

    private Long userId;

    private Long bienId;

    private LocalDate dateDebut;

    private int duree;

    private LocalDate dateFin;
}