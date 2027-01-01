package com.immohorizon.propertymanagement.dto;
import jakarta.validation.constraints.*;
import lombok.*;
import java.time.LocalDate;

@Getter
@Setter
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ContratRequestDTO {

    @NotNull(message = "User ID is required")
    private int userId;

    @NotNull(message = "Bien ID is required")
    private long bienId;

    @NotNull(message = "Start date is required")
    private LocalDate dateDebut;

    @NotNull(message = "Duration is required")
    @Positive(message = "Duration must be greater than zero")
    private Integer duree;

    @NotNull(message = "End date is required")
    private LocalDate dateFin;
}