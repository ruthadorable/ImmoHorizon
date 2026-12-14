package com.immohorizon.propertymanagement;

import com.immohorizon.propertymanagement.Enum.StatutReservation;
import com.immohorizon.propertymanagement.model.Bien;
import com.immohorizon.propertymanagement.model.ReservationVisite;
import com.immohorizon.propertymanagement.repository.BienRepository;
import com.immohorizon.propertymanagement.repository.ReservationVisiteRepository;

import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.*;

@SpringBootApplication
@EnableJpaAuditing
public class PropertyManagementApplication {

    public static void main(String[] args) {
        SpringApplication.run(PropertyManagementApplication.class, args);
    }

    @Bean
    CommandLineRunner initReservations(
            ReservationVisiteRepository reservationRepository,
            BienRepository bienRepository) {

        return args -> {

            if (reservationRepository.count() >= 100) {
                System.out.println("Reservations already initialized.");
                return;
            }

            List<Bien> biens = bienRepository.findAll();

            if (biens.isEmpty()) {
                System.out.println("No properties found!");
                return;
            }

            Random random = new Random();

            String[] prenoms = {
                    "Jean", "Marie", "Thomas", "Sophie",
                    "Lucas", "Emma", "Nathan", "Julie",
                    "Louis", "Sarah"
            };

            String[] noms = {
                    "Dupont", "Martin", "Bernard", "Petit",
                    "Robert", "Richard", "Durand", "Leroy"
            };

            String[] animaux = {"Oui", "Non", "Chat", "Chien"};

            String[] commentaires = {
                    "Je suis très intéressé par ce bien.",
                    "Je souhaite organiser une visite rapidement.",
                    "Le logement correspond à mes critères.",
                    "Je souhaiterais obtenir plus d'informations.",
                    "Je suis disponible en semaine."
            };

            List<StatutReservation> statuts =
                    List.of(StatutReservation.values());

            List<ReservationVisite> reservations = new ArrayList<>();

            int numberToCreate =
                    (int) (100 - reservationRepository.count());

            for (int i = 0; i < numberToCreate; i++) {

                ReservationVisite reservation = new ReservationVisite();

                String prenom = prenoms[random.nextInt(prenoms.length)];
                String nom = noms[random.nextInt(noms.length)];

                Bien bien = biens.get(random.nextInt(biens.size()));
                reservation.setBien(bien);

                reservation.setCandidatId((long) (1 + random.nextInt(20)));
                reservation.setAgentId((long) (1 + random.nextInt(5)));

                reservation.setDateVisite(
                        LocalDate.now().plusDays(random.nextInt(271) - 180)
                );

                LocalTime heureDebut = LocalTime.of(
                        9 + random.nextInt(8), 0
                );

                reservation.setHeureDebut(heureDebut);
                reservation.setHeureFin(heureDebut.plusHours(1));

                reservation.setPrenom(prenom);
                reservation.setNom(nom);

                reservation.setEmail(
                        (prenom + "." + nom + i + "@example.com")
                                .toLowerCase()
                );

                reservation.setTelephone(
                        "+3247" + String.format(
                                "%07d",
                                random.nextInt(10_000_000)
                        )
                );

                reservation.setDateEntree(
                        LocalDate.now().plusDays(random.nextInt(180))
                );

                reservation.setOccupants(1 + random.nextInt(5));
                reservation.setEnfants(random.nextInt(4));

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
                        commentaires[random.nextInt(commentaires.length)]
                );

                reservation.setStatut(
                        statuts.get(random.nextInt(statuts.size()))
                );

                reservations.add(reservation);
            }

            reservationRepository.saveAll(reservations);

            System.out.println(
                    numberToCreate + " reservations successfully inserted!"
            );
        };
    }
}
