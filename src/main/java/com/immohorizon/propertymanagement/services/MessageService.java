package com.immohorizon.propertymanagement.services;

import com.immohorizon.propertymanagement.dto.ConversationResponse;
import com.immohorizon.propertymanagement.model.Message;
import com.immohorizon.propertymanagement.model.User;
import com.immohorizon.propertymanagement.repository.MessageRepository;
import com.immohorizon.propertymanagement.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.format.DateTimeFormatter;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class MessageService {

    private final MessageRepository messageRepository;
    private final UserRepository userRepository;

    private static final DateTimeFormatter TIME_FORMATTER =
            DateTimeFormatter.ofPattern("HH:mm");

    public MessageService(
            MessageRepository messageRepository,
            UserRepository userRepository
    ) {
        this.messageRepository = messageRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<ConversationResponse> getMesConversations(Long userId) {

        List<Message> userMessages =
                messageRepository.findBySenderIdOrRecipientId(
                        userId,
                        userId
                );

        // Group messages by conversation
        Map<String, List<Message>> conversations =
                userMessages.stream()
                        .collect(Collectors.groupingBy(
                                Message::getConversationId
                        ));

        return conversations.entrySet().stream()
                .map(entry -> {

                    String conversationId = entry.getKey();
                    List<Message> messages = entry.getValue();

                    Message lastMessage = messages.stream()
                            .max(Comparator.comparing(Message::getCreatedAt))
                            .orElseThrow();

                    // Identify the other participant
                    Long otherUserId =
                            lastMessage.getSenderId().equals(userId)
                                    ? lastMessage.getRecipientId()
                                    : lastMessage.getSenderId();

                    User otherUser = userRepository.findById((long)(otherUserId))
                            .orElse(null);

                    String name = otherUser != null
                            ? otherUser.getPrenom() + " " + otherUser.getNom()
                            : "ImmoHorizon Support";

                    // Count unread messages received by the current user
                    long unread = messages.stream()
                            .filter(message ->
                                    message.getRecipientId().equals(userId)
                                            && message.getReadAt() == null
                            )
                            .count();

                    String time = lastMessage.getCreatedAt()
                            .format(TIME_FORMATTER);

                    return new ConversationResponse(
                            conversationId,
                            name,
                            null,
                            lastMessage.getContent(),
                            time,
                            unread
                    );
                })
                .sorted((a, b) -> {
                    Message first = conversations.get(a.id()).stream()
                            .max(Comparator.comparing(Message::getCreatedAt))
                            .orElseThrow();

                    Message second = conversations.get(b.id()).stream()
                            .max(Comparator.comparing(Message::getCreatedAt))
                            .orElseThrow();

                    return second.getCreatedAt()
                            .compareTo(first.getCreatedAt());
                })
                .toList();
    }
}