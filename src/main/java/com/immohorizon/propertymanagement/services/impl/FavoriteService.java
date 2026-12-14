package com.immohorizon.propertymanagement.services.impl;

import com.immohorizon.propertymanagement.model.Bien;
import com.immohorizon.propertymanagement.model.Favorite;
import com.immohorizon.propertymanagement.model.User;
import com.immohorizon.propertymanagement.repository.BienRepository;
import com.immohorizon.propertymanagement.repository.FavoriteRepository;
import jakarta.persistence.EntityManager;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class FavoriteService {

    private final FavoriteRepository favoriteRepository;
    private final BienRepository bienRepository;
    private final EntityManager entityManager;

    public FavoriteService(
            FavoriteRepository favoriteRepository,
            BienRepository bienRepository,
            EntityManager entityManager) {
        this.favoriteRepository = favoriteRepository;
        this.bienRepository = bienRepository;
        this.entityManager = entityManager;
    }

    private User getUserReference(Long userId) {
        return entityManager.getReference(User.class, userId);
    }

    @Transactional(readOnly = true)
    public List<Long> getFavorites(Long userId) {

        User user = getUserReference(userId);

        return favoriteRepository.findByUser(user)
                .stream()
                .map(favorite -> favorite.getBien().getIdBien())
                .toList();
    }

    @Transactional
    public void saveFavorite(Long userId, Long bienId) {

        User user = getUserReference(userId);

        Bien bien = bienRepository.findById(bienId)
                .orElseThrow(() ->
                        new EntityNotFoundException(
                                "Property not found: " + bienId
                        )
                );

        // Avoid duplicate favorites
        if (favoriteRepository.existsByUserAndBien(user, bien)) {
            return;
        }

        Favorite favorite = new Favorite(user, bien);

        favoriteRepository.save(favorite);
    }

    @Transactional
    public void removeFavorite(Long userId, Long bienId) {

        User user = getUserReference(userId);

        Bien bien = entityManager.getReference(Bien.class, bienId);

        favoriteRepository.deleteByUserAndBien(user, bien);
    }
}
