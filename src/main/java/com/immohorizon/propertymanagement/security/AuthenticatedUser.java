package com.immohorizon.propertymanagement.security;

public record AuthenticatedUser(
        Long id,
        String email
) {}