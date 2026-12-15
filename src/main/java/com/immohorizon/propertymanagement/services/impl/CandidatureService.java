package com.immohorizon.propertymanagement.services.impl;

import com.immohorizon.propertymanagement.dto.CandidatureResponseDTO;
import com.immohorizon.propertymanagement.model.Candidature;
import com.immohorizon.propertymanagement.repository.BienRepository;
import com.immohorizon.propertymanagement.repository.CandidatureRepository;
import com.immohorizon.propertymanagement.repository.DocumentRepository;
import com.immohorizon.propertymanagement.repository.UserRepository;
import com.immohorizon.propertymanagement.services.S3Service;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;
import com.immohorizon.propertymanagement.model.Bien;
import com.immohorizon.propertymanagement.model.User;
import com.immohorizon.propertymanagement.model.Document;
import com.immohorizon.propertymanagement.Enum.StatutCandidature;
import org.springframework.web.multipart.MultipartFile;
import java.math.BigDecimal;
import java.time.LocalDate;

@Service
public class CandidatureService {

    private final CandidatureRepository candidatureRepository;
    private final UserRepository userRepository;
    private final BienRepository bienRepository;
    private final DocumentRepository documentRepository;
    private final S3Service s3Service;


    public CandidatureService(
            CandidatureRepository candidatureRepository, UserRepository userRepository, BienRepository bienRepository, DocumentRepository documentRepository, S3Service s3Service
    ) {
        this.candidatureRepository = candidatureRepository;
        this.userRepository = userRepository;
        this.bienRepository = bienRepository;
        this.documentRepository = documentRepository;
        this.s3Service = s3Service;
    }

    @Transactional(readOnly = true)
    public List<CandidatureResponseDTO> getMesCandidatures(Long userId) {

        return candidatureRepository
                .findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(c -> new CandidatureResponseDTO(

                        c.getIdDossier(),

                        c.getBien() != null
                                ? c.getBien().getIdBien()
                                : null,

                        c.getBien() != null
                                ? c.getBien().getTitle()
                                : null,

                        c.getTelephone(),

                        c.getSituationProfessionnelle(),

                        c.getRevenusMensuels(),

                        c.getNombreOccupants(),

                        c.getDateEntreeSouhaitee(),

                        c.getMessage(),

                        c.getStatut(),

                        c.getCreatedAt()

                ))
                .toList();
    }

    @Transactional
    public Candidature createCandidature(
            Long userId,
            Long bienId,
            String telephone,
            String situationProfessionnelle,
            BigDecimal revenusMensuels,
            Integer nombreOccupants,
            LocalDate dateEntreeSouhaitee,
            String message,
            List<MultipartFile> documents
    ) {

        // 1. Vérifier l'utilisateur
        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new RuntimeException("Utilisateur introuvable"));

        // 2. Vérifier le bien
        Bien bien = bienRepository.findById(bienId)
                .orElseThrow(() ->
                        new RuntimeException("Bien immobilier introuvable"));

        // 3. Vérifier les documents
        if (documents == null || documents.isEmpty()) {
            throw new IllegalArgumentException(
                    "Au moins un document est obligatoire");
        }

        // 4. Créer la candidature
        Candidature candidature = new Candidature();

        candidature.setUser(user);
        candidature.setBien(bien);
        candidature.setTelephone(telephone);
        candidature.setSituationProfessionnelle(situationProfessionnelle);
        candidature.setRevenusMensuels(revenusMensuels);
        candidature.setNombreOccupants(nombreOccupants);
        candidature.setDateEntreeSouhaitee(dateEntreeSouhaitee);
        candidature.setMessage(message);
        candidature.setStatut(StatutCandidature.EN_ATTENTE);

        Candidature savedCandidature =
                candidatureRepository.save(candidature);

        // 5. Enregistrer les documents dans S3 puis leurs métadonnées en DB
        for (MultipartFile file : documents) {

            if (file == null || file.isEmpty()) {
                continue;
            }

            // TODO : appeler ton service S3 existant ici
            // String s3Key = s3Service.uploadFile(file);

            Document document = new Document();

            document.setOriginalFileName(file.getOriginalFilename());
            document.setFileName(file.getOriginalFilename());
            document.setContentType(file.getContentType());
            document.setSize(file.getSize());

            // document.setS3Key(s3Key);

            document.setCandidature(savedCandidature);

            documentRepository.save(document);
        }

        return savedCandidature;
    }

    @Transactional(readOnly = true)
    public CandidatureResponseDTO getCandidatureById(Long id, Long userId) {

        Candidature candidature = candidatureRepository
                .findByIdDossierAndUserId(id, userId)
                .orElseThrow(() -> new RuntimeException(
                        "Candidature not found or access denied"
                ));

        return new CandidatureResponseDTO(
                candidature.getIdDossier(),
                candidature.getBien() != null
                        ? candidature.getBien().getIdBien() : null,
                candidature.getBien() != null
                        ? candidature.getBien().getTitle() : null,
                candidature.getTelephone(),
                candidature.getSituationProfessionnelle(),
                candidature.getRevenusMensuels(),
                candidature.getNombreOccupants(),
                candidature.getDateEntreeSouhaitee(),
                candidature.getMessage(),
                candidature.getStatut(),
                candidature.getCreatedAt()
        );
    }

}