package com.immohorizon.propertymanagement.security;

public class AuthenticatedUser {

    private Long idUser;
    private String email;
    private String role;

    public Long getIdUser() {
        return idUser;
    }

    public String getEmail() {
        return email;
    }

    public String getRole() {
        return role;
    }

    public AuthenticatedUser(Long idUser, String email, String role) {
        this.idUser = idUser;
        this.email = email;
        this.role = role;
    }
// Other constructors and getters
}