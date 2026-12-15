
package com.immohorizon.propertymanagement.security;

import com.immohorizon.propertymanagement.model.User;
import com.immohorizon.propertymanagement.repository.UserRepository;
import com.immohorizon.propertymanagement.services.JwtService;

import io.jsonwebtoken.JwtException;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private static final Logger log =
            LoggerFactory.getLogger(JwtAuthenticationFilter.class);

    private final JwtService jwtService;
    private final UserRepository userRepository;

    public JwtAuthenticationFilter(
            JwtService jwtService,
            UserRepository userRepository
    ) {
        this.jwtService = jwtService;
        this.userRepository = userRepository;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {

        String authHeader = request.getHeader("Authorization");

        // No JWT: continue and let Spring Security handle access.
        if (authHeader == null ||
                !authHeader.regionMatches(true, 0, "Bearer ", 0, 7)) {

            log.debug("No Bearer token provided for {} {}",
                    request.getMethod(), request.getRequestURI());

            filterChain.doFilter(request, response);
            return;
        }

        String token = authHeader.substring(7).trim();

        if (token.isEmpty()) {
            log.warn("Empty Bearer token for {}", request.getRequestURI());
            filterChain.doFilter(request, response);
            return;
        }

        try {

            String email = jwtService.extractEmail(token);

            if (email == null || email.isBlank()) {
                log.warn("JWT does not contain a valid email claim");
                filterChain.doFilter(request, response);
                return;
            }

            if (SecurityContextHolder.getContext().getAuthentication() == null) {

                // Retrieve authenticated user.
                User user = userRepository.findByEmail(email).orElse(null);

                if (user == null) {
                    log.warn("No user found for email: {}", email);
                    filterChain.doFilter(request, response);
                    return;
                }

                // Validate user role.
                String role = String.valueOf(user.getRole());

                if (role.isBlank() || "null".equals(role)) {
                    log.warn("User has no role assigned: {}", email);
                    filterChain.doFilter(request, response);
                    return;
                }

                // Avoid ROLE_ROLE_CLIENT.
                String authority = role.startsWith("ROLE_")
                        ? role
                        : "ROLE_" + role;

                // Build authenticated principal with user ID.
                AuthenticatedUser principal = new AuthenticatedUser(
                        (long) user.getIdUser(),
                        user.getEmail(),user.getRole().toString()
                );

                UsernamePasswordAuthenticationToken authentication =
                        new UsernamePasswordAuthenticationToken(
                                principal,
                                null,
                                List.of(new SimpleGrantedAuthority(authority))
                        );

                authentication.setDetails(
                        new WebAuthenticationDetailsSource()
                                .buildDetails(request)
                );

                // Set authentication context.
                SecurityContext context =
                        SecurityContextHolder.createEmptyContext();

                context.setAuthentication(authentication);
                SecurityContextHolder.setContext(context);

                log.info(
                        "JWT authenticated user: {} with ID: {} and authority: {}",
                        user.getEmail(),
                        user.getIdUser(),
                        authority
                );
            }

        } catch (JwtException | IllegalArgumentException e) {

            log.warn("Invalid or expired JWT for {}: {}",
                    request.getRequestURI(), e.getMessage());

            SecurityContextHolder.clearContext();

        }

        filterChain.doFilter(request, response);
    }
}
