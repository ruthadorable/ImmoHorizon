package com.immohorizon.propertymanagement.controller;

import com.immohorizon.propertymanagement.dto.ReservationVisiteRequest;
import com.immohorizon.propertymanagement.dto.ReservationVisiteResponse;
import com.immohorizon.propertymanagement.model.ReservationVisite;
import com.immohorizon.propertymanagement.security.AuthenticatedUser;
import com.immohorizon.propertymanagement.services.ReservationVisiteService;
import com.immohorizon.propertymanagement.services.UserService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.core.Authentication;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;

import java.util.List;

@RestController
@RequestMapping("/api/reservation-visite")
@CrossOrigin(origins="${FRONTEND_URL}")
public class ReservationVisiteController {

    private static final Logger logger =
            LoggerFactory.getLogger(UserService.class);

    private final ReservationVisiteService reservationService;

    public ReservationVisiteController(
            ReservationVisiteService reservationService) {

        this.reservationService = reservationService;
    }

    // Créer une demande de visite
    @PostMapping(value = "/creer",
    consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ReservationVisiteResponse> creerReservation(
            @Valid @RequestPart("reservation") ReservationVisiteRequest request,
            @RequestPart(value = "documents", required = false) List<MultipartFile> documents ) throws Exception {

        ReservationVisite reservation =
                null;
        try {
            reservation = reservationService.creerReservation(request, documents);
        } catch (Exception e) {
            throw new RuntimeException(e);
        }

        ReservationVisiteResponse response =
                new ReservationVisiteResponse(
                        reservation.getIdReservation(),
                        reservation.getStatut().toString(),
                        "Votre demande de visite a été envoyée avec succès."
                );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }
    // Get authenticated user's visits
    @GetMapping("/mes-visites")
    public ResponseEntity<List<ReservationVisiteResponse>> getMesVisites(
            Authentication authentication) {

        logger.info("GET mes-visites");

        AuthenticatedUser user =
                (AuthenticatedUser) authentication.getPrincipal();

        Long candidatId = user.getIdUser();

        List<ReservationVisiteResponse> visites =
                reservationService.getMesVisites(candidatId);

        logger.info("Found {} visits for candidatId: {}",
                visites.size(), candidatId);

        return ResponseEntity.ok(visites);
    }
    // Update visit status
    @PutMapping("/{idReservation}/statut")
    public ResponseEntity<ReservationVisite> updateStatus(
            @PathVariable Long idReservation,
            @RequestParam String statut) {

        ReservationVisite updated =
                reservationService.updateStatus(idReservation, statut);

        return ResponseEntity.ok(updated);
    }

    // Delete a visit reservation
    @DeleteMapping("/{idReservation}")
    public ResponseEntity<Void> deleteReservation(
            @PathVariable Long idReservation) {

        reservationService.deleteReservation(idReservation);

        return ResponseEntity.noContent().build();
    }
}