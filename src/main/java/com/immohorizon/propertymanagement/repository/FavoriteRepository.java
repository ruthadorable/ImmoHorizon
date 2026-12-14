package com.immohorizon.propertymanagement.repository;

import com.immohorizon.propertymanagement.model.Favorite;
import com.immohorizon.propertymanagement.model.User;
import com.immohorizon.propertymanagement.model.Bien;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface FavoriteRepository
        extends JpaRepository<Favorite, Long> {

    List<Favorite> findByUser(User user);

    Optional<Favorite> findByUserAndBien(User user, Bien bien);

    boolean existsByUserAndBien(User user, Bien bien);

    void deleteByUserAndBien(User user, Bien bien);
}
