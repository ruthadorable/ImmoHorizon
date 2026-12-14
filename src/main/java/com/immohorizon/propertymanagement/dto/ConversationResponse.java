package com.immohorizon.propertymanagement.dto;

public record ConversationResponse(
        String id,
        String name,
        String avatar,
        String preview,
        String time,
        long unread
) {}