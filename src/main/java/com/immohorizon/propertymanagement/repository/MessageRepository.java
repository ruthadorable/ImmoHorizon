package com.immohorizon.propertymanagement.repository;

import com.immohorizon.propertymanagement.model.Message;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface MessageRepository extends JpaRepository<Message, Long> {

    List<Message> findBySenderIdOrRecipientId(
            Long senderId,
            Long recipientId
    );

    Optional<Message> findFirstByConversationIdOrderByCreatedAtDesc(
            String conversationId
    );

    long countByConversationIdAndRecipientIdAndReadAtIsNull(
            String conversationId,
            Long recipientId
    );
}