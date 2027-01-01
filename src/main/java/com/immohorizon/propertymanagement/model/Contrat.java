package com.immohorizon.propertymanagement.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

@Entity
@Data
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Table(name="contrats")
public class Contrat {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long idContrat;

        @Column
        private LocalDate dateDebut;

        @Column
        private int duree;

        @Column
        private LocalDate dateFin;

        // Relationship with User
        @ManyToOne(fetch = FetchType.LAZY)
        @JoinColumn(name = "user_id", nullable = false)
        private User user;

        // Relationship with Bien
        @ManyToOne(fetch = FetchType.LAZY)
        @JoinColumn(name = "bien_id", nullable = false)
        private Bien bien;

}
