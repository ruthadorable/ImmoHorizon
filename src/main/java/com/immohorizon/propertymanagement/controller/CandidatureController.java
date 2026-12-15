package com.immohorizon.propertymanagement.controller;

import com.immohorizon.propertymanagement.dto.CandidatureResponseDTO;
import com.immohorizon.propertymanagement.model.User;
import com.immohorizon.propertymanagement.services.impl.CandidatureService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import com.immohorizon.propertymanagement.model.Candidature;
import com.immohorizon.propertymanagement.security.AuthenticatedUser;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@Slf4j
@RestController
@RequestMapping("/api/candidatures")
@CrossOrigin(origins="${FRONTEND_URL}")
public class CandidatureController {

    private static final Logger logger =
            LoggerFactory.getLogger(CandidatureController.class);

    private final CandidatureService candidatureService;

    public CandidatureController(
            CandidatureService candidatureService
    ) {
        this.candidatureService = candidatureService;
    }

    @GetMapping("/me")
    public ResponseEntity<List<CandidatureResponseDTO>> getMesCandidatures(
            Authentication authentication) {

        Long userId = getCurrentUserId(authentication);

        logger.info("GET candidatures for user {}", userId);

        return ResponseEntity.ok(
                candidatureService.getMesCandidatures(userId)
        );


    }
    private Long getCurrentUserId(Authentication authentication) {

        AuthenticatedUser authenticatedUser =
                (AuthenticatedUser) authentication.getPrincipal();

        return authenticatedUser.getIdUser();
    }

    @GetMapping("/{id}")
    public ResponseEntity<CandidatureResponseDTO> getCandidatureById(
            @PathVariable Long id,
            Authentication authentication
    ) {

        AuthenticatedUser user =
                (AuthenticatedUser) authentication.getPrincipal();

        Long userId = user.getIdUser();

        logger.info("GET candidature {} for user {}", id, userId);

        return ResponseEntity.ok(
                candidatureService.getCandidatureById(id, (long) userId)
        );
    }
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> createCandidature(

            @RequestParam Long bienId,
            @RequestParam String telephone,
            @RequestParam String situationProfessionnelle,
            @RequestParam BigDecimal revenusMensuels,
            @RequestParam Integer nombreOccupants,
            @RequestParam LocalDate dateEntreeSouhaitee,
            @RequestParam(required = false) String message,
            @RequestParam("documents") List<MultipartFile> documents,

            Authentication authentication
    ) {

        AuthenticatedUser user =
                (AuthenticatedUser) authentication.getPrincipal();

        Long userId = user.getIdUser();

        return ResponseEntity.ok(
                candidatureService.createCandidature(
                        userId,
                        bienId,
                        telephone,
                        situationProfessionnelle,
                        revenusMensuels,
                        nombreOccupants,
                        dateEntreeSouhaitee,
                        message,
                        documents
                )
        );
    }
}