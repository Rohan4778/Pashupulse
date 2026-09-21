package org.pashupulse.common.security;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.Optional;
import java.util.UUID;

public final class SecurityUtils {

    private SecurityUtils() {}

    public static Optional<String> getCurrentUserId() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.isAuthenticated() && authentication.getPrincipal() != null) {
            String principal = authentication.getPrincipal().toString();
            if (!"anonymousUser".equalsIgnoreCase(principal)) {
                return Optional.of(principal);
            }
        }
        return Optional.empty();
    }

    public static Optional<UUID> getCurrentUserUuid() {
        return getCurrentUserId().flatMap(id -> {
            try {
                return Optional.of(UUID.fromString(id));
            } catch (IllegalArgumentException e) {
                return Optional.empty();
            }
        });
    }

    public static Optional<String> getCurrentUserRole() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.isAuthenticated()) {
            for (GrantedAuthority authority : authentication.getAuthorities()) {
                return Optional.of(authority.getAuthority());
            }
        }
        return Optional.empty();
    }

    public static boolean hasRole(String roleName) {
        String target = roleName.startsWith("ROLE_") ? roleName : "ROLE_" + roleName;
        return getCurrentUserRole().map(r -> r.equalsIgnoreCase(target)).orElse(false);
    }

    public static boolean isFarmer() {
        return hasRole("FARMER");
    }

    public static boolean isVet() {
        return hasRole("VET") || hasRole("PARAVET");
    }

    public static boolean isOfficer() {
        return hasRole("OFFICER") || hasRole("ADMIN");
    }
}

