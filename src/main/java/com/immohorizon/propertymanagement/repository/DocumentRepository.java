package com.immohorizon.propertymanagement.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.immohorizon.propertymanagement.model.Document;

public interface DocumentRepository extends JpaRepository<Document, Long> {
}
