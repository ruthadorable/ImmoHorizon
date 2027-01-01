package com.immohorizon.propertymanagement.model;

import jakarta.persistence.*;
import lombok.*;

import java.sql.Date;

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
        private Date dateDebut;

        @Column
        private int duree;

        @Column
        private Date dateFin;

        // Relationship with User
        @ManyToOne(fetch = FetchType.LAZY)
        @JoinColumn(name = "user_id", nullable = false)
        private User user;

        // Relationship with Bien
        @ManyToOne(fetch = FetchType.LAZY)
        @JoinColumn(name = "bien_id", nullable = false)
        private Bien bien;

}
