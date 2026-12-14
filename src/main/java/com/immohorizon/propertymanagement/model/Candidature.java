package com.immohorizon.propertymanagement.model;

import com.immohorizon.propertymanagement.Enum.StatutCandidature;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Data
@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Table(name="candidatures")
public class Candidature {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(unique = true)
    private long idDossier;

    // Relationship with User
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_user", nullable = false)
    private User user;

    // Relationship with Bien
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_bien", nullable = false)
    private Bien bien;

    @Column(name = "telephone", nullable = false, length = 30)
    private String telephone;

    @Column(name = "situation_professionnelle", nullable = false)
    private String situationProfessionnelle;

    @Column(name = "revenus_mensuels", precision = 12, scale = 2)
    private BigDecimal revenusMensuels;

    @Column(name = "nombre_occupants")
    private Integer nombreOccupants;

    @Column(name = "date_entree_souhaitee")
    private LocalDate dateEntreeSouhaitee;

    @Column(name = "message", columnDefinition = "TEXT")
    private String message;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private StatutCandidature statut = StatutCandidature.EN_ATTENTE;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = createdAt;

        if (statut == null) {
            statut = StatutCandidature.EN_ATTENTE;
        }
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }


}
