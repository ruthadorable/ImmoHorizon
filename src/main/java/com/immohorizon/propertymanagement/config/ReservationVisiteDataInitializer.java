package com.immohorizon.propertymanagement.config;

import com.immohorizon.propertymanagement.Enum.StatutReservation;
import com.immohorizon.propertymanagement.model.Bien;
import com.immohorizon.propertymanagement.model.ReservationVisite;
import com.immohorizon.propertymanagement.repository.BienRepository;
import com.immohorizon.propertymanagement.repository.ReservationVisiteRepository;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Random;

@Configuration
@Profile("dev")
public class ReservationVisiteDataInitializer {

    @Bean
    CommandLineRunner initializeReservations(
            ReservationVisiteRepository reservationRepository,
            BienRepository bienRepository) {

        return args -> {

            long existingCount = reservationRepository.count();

            if (existingCount >= 100) {
                System.out.println(
                        "Reservations already exist. Skipping initialization."
                );
                return;
            }

            List<Bien> biens = bienRepository.findAll();

            if (biens.isEmpty()) {
                System.out.println(
                        "No properties found. Cannot create reservations."
                );
                return;
            }

            Random random = new Random();

            String[] prenoms = {
                    "Jean", "Marie", "Thomas", "Sophie",
                    "Lucas", "Emma", "Nathan", "Julie",
                    "Louis", "Sarah", "Antoine", "Laura"
            };

            String[] noms = {
                    "Dupont", "Martin", "Bernard", "Petit",
                    "Robert", "Richard", "Durand", "Leroy",
                    "Moreau", "Simon", "Laurent", "Michel"
            };

            String[] animaux = {
                    "Non", "Oui", "Chat", "Chien"
            };

            String[] commentaires = {
                    "Je suis très intéressé par ce bien.",
                    "Je souhaite organiser une visite rapidement.",
                    "Le logement correspond à mes critères.",
                    "Je souhaiterais obtenir plus d'informations.",
                    "Je suis disponible en semaine.",
                    "Je souhaite visiter avec ma famille."
            };

            List<StatutReservation> statuts =
                    List.of(StatutReservation.values());

            int numberToCreate = (int) (100 - existingCount);

            List<ReservationVisite> reservations =
                    new java.util.ArrayList<>();

            for (int i = 0; i < numberToCreate; i++) {

                String prenom =
                        prenoms[random.nextInt(prenoms.length)];

                String nom =
                        noms[random.nextInt(noms.length)];

                // Random property
                Bien bien = biens.get(
                        random.nextInt(biens.size())
                );

                // Random visit date: 180 days ago to 90 days ahead
                LocalDate dateVisite = LocalDate.now().plusDays(
                        random.nextInt(271) - 180
                );

                // Random start time between 09:00 and 16:00
                int hour = 9 + random.nextInt(8);

                LocalTime heureDebut =
                        LocalTime.of(hour, 0);

                LocalTime heureFin =
                        heureDebut.plusHours(1);

                ReservationVisite reservation =
                        new ReservationVisite();

                reservation.setBien(bien);

                // Optional identifiers
                reservation.setCandidatId(
                        (long) (1 + random.nextInt(20))
                );

                reservation.setAgentId(
                        (long) (1 + random.nextInt(5))
                );

                reservation.setDateVisite(dateVisite);
                reservation.setHeureDebut(heureDebut);
                reservation.setHeureFin(heureFin);

                reservation.setPrenom(prenom);
                reservation.setNom(nom);

                reservation.setEmail(
                        (prenom + "." + nom + i +
                                "@example.com").toLowerCase()
                );

                reservation.setTelephone(
                        "+3247" + String.format(
                                "%07d",
                                random.nextInt(10_000_000)
                        )
                );

                // Additional information
                reservation.setDateEntree(
                        LocalDate.now().plusDays(
                                random.nextInt(180)
                        )
                );

                reservation.setOccupants(
                        1 + random.nextInt(5)
                );

                reservation.setEnfants(
                        random.nextInt(4)
                );

                reservation.setAnimaux(
                        animaux[random.nextInt(animaux.length)]
                );

                reservation.setRevenuSuffisant(
                        random.nextBoolean() ? "Oui" : "Non"
                );

                reservation.setGarant(
                        random.nextBoolean() ? "Oui" : "Non"
                );

                reservation.setCommentaires(
                        commentaires[
                                random.nextInt(commentaires.length)
                                ]
                );

                // Random status
                StatutReservation statut =
                        statuts.get(
                                random.nextInt(statuts.size())
                        );

                reservation.setStatut(statut);

                reservations.add(reservation);
            }

            reservationRepository.saveAll(reservations);

            System.out.println(
                    numberToCreate + " reservations successfully created!"
            );
        };
    }
}
