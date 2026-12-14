package com.immohorizon.propertymanagement.services;

import com.immohorizon.propertymanagement.dto.BienDto;
import com.immohorizon.propertymanagement.dto.CritereRechercheDto;
import com.immohorizon.propertymanagement.mapper.BienMapper;
import com.immohorizon.propertymanagement.model.Bien;
import com.immohorizon.propertymanagement.model.Image;
import com.immohorizon.propertymanagement.repository.BienRepository;
import jakarta.transaction.Transactional;
import lombok.extern.slf4j.Slf4j;
import org.slf4j.Logger;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.multipart.MultipartFile;
import util.RandomGenerator;

import java.io.IOException;
import java.time.LocalDate;
import java.util.*;
import java.util.concurrent.ThreadLocalRandom;
import java.util.stream.Collectors;

import com.immohorizon.propertymanagement.Enum.TypeBien;

@Slf4j
@Service
public class BienService {

    private final BienRepository bienRepository;
    private final S3Service s3Service;
    private final ImageService imageService;
    private final BienMapper mapper;

    @Autowired
    public BienService(BienRepository bienRepository, S3Service s3Service, ImageService imageService, BienMapper mapper) {
        this.bienRepository = bienRepository;
        this.s3Service=s3Service;
        this.imageService=imageService;
        this.mapper = mapper;
    }

    public List<Bien> getAllBiens() {

        List<Bien> biens = bienRepository.findAll();
        return biens;
    }

    @Transactional(rollbackOn = Exception.class)
    public Bien creerBien(BienDto bienDto, List<MultipartFile> images)
            throws Exception {

        Bien bien = mapper.toEntity(bienDto);

        // Initialize images collection
        if (bien.getImages() == null) {
            bien.setImages(new ArrayList<>());
        }

        List<String> uploadedKeys = new ArrayList<>();
        boolean cleanupRegistered = false;

        try {

            // Upload images to S3
            if (images != null) {
                for (MultipartFile file : images) {

                    if (file == null || file.isEmpty()) {
                        continue;
                    }

                    String key = s3Service.uploadFile(file);
                    uploadedKeys.add(key);

                    Image img = new Image();
                    img.setImageKey(key);
                    img.setUrl(s3Service.generateDirectS3Url(key));
                    img.setPrimary(bien.getImages().isEmpty());
                    img.setBien(bien);

                    bien.getImages().add(img);
                }
            }

            // Ensure exactly one primary image
            ensurePrimaryImage(bien);

            // Register cleanup before saving
            registerS3Cleanup(
                    Collections.emptyList(),
                    uploadedKeys
            );
            cleanupRegistered = true;

            // Save property
            Bien saved = bienRepository.save(bien);

            return saved;

        } catch (Exception e) {

            // If an upload failed before cleanup was registered
            if (!cleanupRegistered && !uploadedKeys.isEmpty()) {
                registerS3Cleanup(
                        Collections.emptyList(),
                        uploadedKeys
                );
            }

            log.error("Failed to create property", e);
            throw e;
        }
    }

    private void registerS3Cleanup(
            List<String> oldKeysToDelete,
            List<String> newlyUploadedKeys
    ) {

        if (!TransactionSynchronizationManager.isSynchronizationActive()) {
            throw new IllegalStateException(
                    "No active transaction synchronization"
            );
        }

        TransactionSynchronizationManager.registerSynchronization(
                new TransactionSynchronization() {

                    @Override
                    public void afterCommit() {
                        // Delete old images only after DB commit.
                        oldKeysToDelete.forEach(
                                BienService.this::deleteS3Safely
                        );
                    }

                    @Override
                    public void afterCompletion(int status) {

                        // If DB transaction rolled back, remove new uploads.
                        if (status != STATUS_COMMITTED) {
                            newlyUploadedKeys.forEach(
                                    BienService.this::deleteS3Safely
                            );
                        }
                    }
                }
        );
    }

    private void deleteS3Safely(String key) {
        try {
            s3Service.deleteFile(key);
        } catch (Exception e) {
            log.error("Failed to delete S3 object: {}", key, e);
        }
    }

    private void ensurePrimaryImage(Bien bien) {

        if (bien.getImages() == null || bien.getImages().isEmpty()) {
            return;
        }

        // Keep the existing primary image, if one exists.
        Image primary = bien.getImages()
                .stream()
                .filter(Image::isPrimary)
                .findFirst()
                .orElse(bien.getImages().get(0));

        // Ensure only one image is primary.
        for (Image image : bien.getImages()) {
            image.setPrimary(image == primary);
        }
    }


    public List<Bien> getBiensALouer() {
        return bienRepository.findByTypeIgnoreCase("A louer");
    }

    public List<Bien> getBiensAVendre() {
        return bienRepository.findByTypeIgnoreCase("A vendre");
    }

    public List<Bien> getBiensRecents() {

        LocalDate futur = LocalDate.now().plusMonths(3);
        LocalDate passe = LocalDate.now().minusMonths(3);

        return bienRepository.findByDisponibiliteBetween(
                passe,
                futur
        );
    }


        /**
         * Recherche rapide par mot-clé
         */
        public List<Bien> rechercheRapide(String motCle) {

            return bienRepository
                    .findByCommuneContainingIgnoreCaseOrTypeDeBienContainingIgnoreCase(
                            motCle,
                            motCle
                    );
        }

        /**
         * Recherche détaillée
         */

        public List<Bien> rechercheDetaillee(CritereRechercheDto critere) {

            if (critere == null) {
                throw new IllegalArgumentException(
                        "Les critères de recherche ne peuvent pas être null."
                );
            }

            List<Bien> biens = bienRepository.findAll();

            System.out.println("Total biens : " + biens.size());
            System.out.println("Critères : " + critere);

            List<Bien> result = biens.stream()

                    // Commune
                    .filter(b -> matchesIgnoreCase(
                            b.getCommune(), critere.getCommune()
                    ))

                    // Type et type de bien
                    .filter(b -> matchesIgnoreCase(
                            b.getType(), critere.getType()
                    ))
                    .filter(b -> matchesIgnoreCase(
                            b.getTypeDeBien(), critere.getTypeDeBien()
                    ))

                    // Prix minimum et maximum
                    .filter(b -> matchesMin(
                            b.getPrix(), critere.getMinPrix()
                    ))
                    .filter(b -> matchesMax(
                            b.getPrix(), critere.getMaxPrix()
                    ))

                    // Superficie minimum et maximum
                    .filter(b -> matchesMin(
                            b.getSurfaceHabitable(), critere.getMinSuperficie()
                    ))
                    .filter(b -> matchesMax(
                            b.getSurfaceHabitable(), critere.getMaxSuperficie()
                    ))

                    // Nombre de chambres et salles de bain
                    .filter(b -> matchesNumber(
                            b.getChambres(), critere.getChambres()
                    ))
                    .filter(b -> matchesNumber(
                            b.getSalleDeBain(), critere.getSalleDeBain()
                    ))

                    // PEB
                    .filter(b -> matchesIgnoreCase(
                            b.getPeb(), critere.getPeb()
                    ))

                    // Équipements et caractéristiques booléennes
                    .filter(b -> matchesValue(
                            b.getJardin(), critere.getJardin()
                    ))
                    .filter(b -> matchesValue(
                            b.getGarage(), critere.getGarage()
                    ))
                    .filter(b -> matchesValue(
                            b.getParking(), critere.getParking()
                    ))
                    .filter(b -> matchesValue(
                            b.getTerrasse(), critere.getTerrasse()
                    ))
                    .filter(b -> matchesValue(
                            b.getMeuble(), critere.getMeuble()
                    ))
                    .filter(b -> matchesValue(
                            b.getAscenseur(), critere.getAscenseur()
                    ))
                    .filter(b -> matchesValue(
                            b.isDisponible(), critere.getDisponible()
                    ))
                    .filter(b -> matchesValue(
                            b.isCave(), critere.getCave()
                    ))

                    // État
                    .filter(b -> matchesValue(
                            b.getEtat(), critere.getEtat()
                    ))

                    // Nombre d'étages
                    .filter(b -> matchesNumber(
                            b.getEtages(), critere.getEtages()
                    ))

                    // Surface jardin / terrasse
                    .filter(b -> matchesNumber(
                            b.getSurfaceJardinTerrasse(),
                            critere.getSurfaceJarTerrasse()
                    ))

                    // Année de construction : 0 signifie aucun filtre
                    .filter(b -> isUnsetYear(critere.getAnneeDeConstruction())
                                    || matchesNumber(
                                    b.getAnnee_construction(),
                                    critere.getAnneeDeConstruction()
                            )
                    )

                    .collect(Collectors.toList());

            System.out.println("Résultats : " + result.size());

            return result;
        }


    private boolean matchesIgnoreCase(String actual, String requested) {
        return requested == null
                || requested.isBlank()
                || (actual != null
                && actual.equalsIgnoreCase(requested.trim()));
    }

    private boolean matchesMin(Number actual, Number minimum) {
        return minimum == null
                || (actual != null
                && actual.doubleValue() >= minimum.doubleValue());
    }

    private boolean matchesMax(Number actual, Number maximum) {
        return maximum == null
                || (actual != null
                && actual.doubleValue() <= maximum.doubleValue());
    }

    private boolean matchesNumber(Number actual, Number requested) {
        return requested == null
                || (actual != null
                && Double.compare(
                actual.doubleValue(),
                requested.doubleValue()
        ) == 0);
    }

    private boolean matchesValue(Object actual, Object requested) {
        return requested == null || Objects.equals(actual, requested);
    }

    private boolean isUnsetYear(Number year) {
        return year == null || year.doubleValue() == 0;
    }


    public Bien getBienById(long id) {
        return bienRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Bien introuvable")
                );
    }



    @Transactional(rollbackOn = Exception.class)
    public Bien updateBien(
            long id,
            BienDto request,
            List<MultipartFile> newImages,
            List<Integer> deletedImages
    ) throws IOException {

        Bien bien = bienRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Bien not found: " + id)
                );

        List<String> oldKeysToDelete = new ArrayList<>();
        List<String> newlyUploadedKeys = new ArrayList<>();

        try {

            // 1. Update property information
            bien =mapper.toEntity(request);

            // 2. Remove selected images from the database collection.
            // Do NOT delete them from S3 yet.

            if (deletedImages != null && !deletedImages.isEmpty()) {

                Iterator<Image> iterator = bien.getImages().iterator();

                while (iterator.hasNext()) {

                    Image image = iterator.next();

                    if (deletedImages.contains(image.getId())) {

                        if (image.getImageKey() != null) {
                            oldKeysToDelete.add(image.getImageKey());
                        }

                        iterator.remove();
                    }
                }
            }

            // 3. Upload new images using EC2 IAM Role credentials

            if (newImages != null) {

                for (MultipartFile file : newImages) {

                    if (file == null || file.isEmpty()) {
                        continue;
                    }

                    String key = s3Service.uploadFile(file);
                    newlyUploadedKeys.add(key);

                    Image image = new Image();

                    image.setImageKey(key);
                    image.setUrl(s3Service.generateDirectS3Url(key));

                    image.setPrimary(false);
                    image.setBien(bien);

                    bien.getImages().add(image);

                    log.info(
                            "New property image uploaded: {}",
                            key
                    );
                }
            }

            // 4. Ensure exactly one primary image

            ensurePrimaryImage(bien);

            // 5. Persist changes in MySQL

            Bien savedBien = bienRepository.saveAndFlush(bien);

            // 6. Schedule S3 cleanup only after transaction outcome

            registerS3Cleanup(
                    oldKeysToDelete,
                    newlyUploadedKeys
            );

            return savedBien;

        } catch (Exception e) {

            log.error(
                    "Failed to update property {}",
                    id,
                    e
            );

            // The transaction synchronization will clean up
            // newly uploaded files if the transaction rolls back.

            throw e;
        }
    }


    @Transactional
    public void deleteBien(Long id) {

        Bien bien = bienRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Property not found with id: " + id
                        )
                );

        List<String> imageKeys = bien.getImages()
                .stream()
                .map(Image::getImageKey)
                .filter(Objects::nonNull)
                .toList();

        bienRepository.delete(bien);

        registerS3Cleanup(
                imageKeys,
                Collections.emptyList()
        );
    }

    @Transactional(rollbackOn = Exception.class)
    public Image addImage(Long bienId, String imageKey) throws Exception {

        Bien bien = bienRepository.findById(bienId)
                .orElseThrow(() ->
                        new RuntimeException("Bien introuvable : " + bienId)
                );

        if (bien.getImages() == null) {
            bien.setImages(new ArrayList<>());
        }

        Image image = new Image();
        image.setImageKey(imageKey);
        image.setUrl(s3Service.generateDirectS3Url(imageKey));
        image.setBien(bien);

        // Make it primary only if no primary image exists.
        boolean hasPrimary = bien.getImages()
                .stream()
                .anyMatch(Image::isPrimary);

        image.setPrimary(!hasPrimary);

        List<String> uploadedKeys = Collections.singletonList(imageKey);

        try {
            bien.getImages().add(image);

            ensurePrimaryImage(bien);

            bienRepository.saveAndFlush(bien);

            return image;

        } catch (Exception e) {

            registerS3Cleanup(
                    Collections.emptyList(),
                    uploadedKeys
            );

            log.error("Failed to associate image with property {}", bienId, e);
            throw e;
        }
    }


}
