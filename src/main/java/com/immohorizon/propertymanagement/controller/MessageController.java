package com.immohorizon.propertymanagement.controller;

import com.immohorizon.propertymanagement.dto.ConversationResponse;
import com.immohorizon.propertymanagement.security.AuthenticatedUser;
import com.immohorizon.propertymanagement.services.MessageService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/messages")
public class MessageController {

    private final MessageService messageService;

    public MessageController(MessageService messageService) {
        this.messageService = messageService;
    }

    @GetMapping("/mes-conversations")
    public ResponseEntity<List<ConversationResponse>> getMesConversations(
            Authentication authentication
    ) {

        AuthenticatedUser user =
                (AuthenticatedUser) authentication.getPrincipal();

        return ResponseEntity.ok(
                messageService.getMesConversations(user.getIdUser())
        );
    }
}