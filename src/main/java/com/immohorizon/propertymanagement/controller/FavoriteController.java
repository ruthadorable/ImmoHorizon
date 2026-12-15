package com.immohorizon.propertymanagement.controller;

import com.immohorizon.propertymanagement.services.impl.FavoriteService;
import com.immohorizon.propertymanagement.security.AuthenticatedUser;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/favorites")
public class FavoriteController {

    private static final Logger logger =
            LoggerFactory.getLogger(FavoriteController.class);

    private final FavoriteService favoriteService;

    public FavoriteController(FavoriteService favoriteService) {
        this.favoriteService = favoriteService;
    }

    private Long getAuthenticatedUserId(Authentication authentication) {
        AuthenticatedUser user =
                (AuthenticatedUser) authentication.getPrincipal();

        return user.getIdUser();
    }

    // GET: Retrieve all favorite property IDs
    @GetMapping
    public ResponseEntity<List<Long>> getFavorites(
            Authentication authentication) {

        Long userId = getAuthenticatedUserId(authentication);

        logger.info("Retrieving favorites for user {}", userId);

        return ResponseEntity.ok(
                favoriteService.getFavorites(userId)
        );
    }

    // POST: Add a property to favorites
    @PostMapping("/{bienId}")
    public ResponseEntity<Void> saveFavorite(
            @PathVariable Long bienId,
            Authentication authentication) {

        Long userId = getAuthenticatedUserId(authentication);

        logger.info(
                "Adding property {} to favorites for user {}",
                bienId,
                userId
        );

        favoriteService.saveFavorite(userId, bienId);

        return ResponseEntity.ok().build();
    }

    // DELETE: Remove a property from favorites
    @DeleteMapping("/{bienId}")
    public ResponseEntity<Void> removeFavorite(
            @PathVariable Long bienId,
            Authentication authentication) {

        Long userId = getAuthenticatedUserId(authentication);

        logger.info(
                "Removing property {} from favorites for user {}",
                bienId,
                userId
        );

        favoriteService.removeFavorite(userId, bienId);

        return ResponseEntity.noContent().build();
    }
}
