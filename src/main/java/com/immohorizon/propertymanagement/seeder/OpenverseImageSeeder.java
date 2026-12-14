package com.immohorizon.propertymanagement.seeder;

import com.fasterxml.jackson.databind.JsonNode;

import com.immohorizon.propertymanagement.model.Bien;
import com.immohorizon.propertymanagement.repository.BienRepository;
import com.immohorizon.propertymanagement.repository.ImageRepository;
import com.immohorizon.propertymanagement.services.OpenverseImageImporter;
import com.immohorizon.propertymanagement.services.OpenverseService;

import lombok.RequiredArgsConstructor;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@Profile("seed")
@RequiredArgsConstructor
public class OpenverseImageSeeder implements CommandLineRunner {

    private static final int TARGET_IMAGES = 100;

    private final OpenverseService openverseService;
    private final OpenverseImageImporter imageImporter;

    private final BienRepository bienRepository;
    private final ImageRepository imageRepository;

    private final List<String> queries = List.of(
            "modern house exterior",
            "luxury villa",
            "modern apartment interior",
            "real estate living room",
            "modern kitchen",
            "house garden",
            "contemporary home",
            "apartment building"
    );



    @Override
    public void run(String... args) {

        System.out.println("Starting Openverse import...");

        List<Bien> biens = bienRepository.findAll();

        if (biens.isEmpty()) {
            throw new IllegalStateException(
                    "No existing properties found in MySQL."
            );
        }

        long existing =
                imageRepository.countBySourceProvider("OPENVERSE");

        if (existing >= TARGET_IMAGES) {
            System.out.println(
                    "100 Openverse images already imported."
            );
            return;
        }

        int imported = 0;
        int propertyIndex = 0;

        int remaining =
                TARGET_IMAGES - (int) existing;

        for (String query : queries) {

            if (imported >= remaining) {
                break;
            }

            System.out.println(
                    "Searching Openverse: " + query
            );

            for (int page = 1; page <= 5; page++) {

                if (imported >= remaining) {
                    break;
                }

                try {

                    JsonNode response =
                            openverseService.search(query, page);

                    JsonNode results =
                            response.path("results");

                    if (!results.isArray() ||
                            results.isEmpty()) {
                        break;
                    }

                    for (JsonNode photo : results) {

                        if (imported >= remaining) {
                            break;
                        }

                        Bien bien = biens.get(
                                propertyIndex % biens.size()
                        );

                        boolean success =
                                imageImporter.importImage(
                                        photo, bien
                                );

                        if (success) {

                            imported++;
                            propertyIndex++;

                            System.out.println(
                                    "Imported: " +
                                            (existing + imported) +
                                            "/" + TARGET_IMAGES
                            );
                        }
                    }

                    // Avoid sending requests too quickly
                    Thread.sleep(250);

                } catch (InterruptedException ex) {

                    Thread.currentThread().interrupt();

                    throw new IllegalStateException(
                            "Import interrupted", ex
                    );

                } catch (Exception ex) {

                    System.err.println(
                            "Search failed for " + query +
                                    ": " + ex.getMessage()
                    );

                    break;
                }
            }
        }

        long total =
                imageRepository.countBySourceProvider("OPENVERSE");

        System.out.println("--------------------------------");
        System.out.println("Openverse import completed.");
        System.out.println("New images: " + imported);
        System.out.println("Total imported: " + total);
        System.out.println("--------------------------------");

        if (total < TARGET_IMAGES) {
            System.err.println(
                    "Only " + total +
                            " images imported. Run the seeder again later."
            );
        }
    }
}
