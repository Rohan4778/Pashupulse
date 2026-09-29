package org.pashupulse.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Collections;
import java.util.Locale;
import java.util.Set;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private static final Logger log = LoggerFactory.getLogger(JwtAuthenticationFilter.class);

    private static final Set<String> SUPPORTED_ROLES = Set.of(
            "ROLE_FARMER",
            "ROLE_VET",
            "ROLE_OFFICER",
            "ROLE_PARAVET",
            "ROLE_ADMIN"
    );

    private final JwtTokenProvider tokenProvider;

    public JwtAuthenticationFilter(JwtTokenProvider tokenProvider) {
        this.tokenProvider = tokenProvider;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {
        String jwt = getJwtFromRequest(request);

        if (StringUtils.hasText(jwt) && tokenProvider.validateToken(jwt)) {
            try {
                String userId = tokenProvider.getUserIdFromToken(jwt);
                String rawRole = tokenProvider.getRoleFromToken(jwt);
                String normalizedRole = normalizeAndValidateRole(rawRole);

                if (StringUtils.hasText(userId) && normalizedRole != null) {
                    SimpleGrantedAuthority authority = new SimpleGrantedAuthority(normalizedRole);
                    UsernamePasswordAuthenticationToken authentication =
                            new UsernamePasswordAuthenticationToken(userId, null, Collections.singletonList(authority));
                    authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));

                    SecurityContextHolder.getContext().setAuthentication(authentication);
                } else {
                    SecurityContextHolder.clearContext();
                }
            } catch (Exception ex) {
                SecurityContextHolder.clearContext();
                log.debug("[JwtAuthenticationFilter] Failed to set user authentication from token: {}", ex.getMessage());
            }
        }

        filterChain.doFilter(request, response);
    }

    private String normalizeAndValidateRole(String role) {
        if (!StringUtils.hasText(role)) {
            return null;
        }
        String trimmed = role.trim().toUpperCase(Locale.ROOT);
        String candidate = trimmed.startsWith("ROLE_") ? trimmed : "ROLE_" + trimmed;
        return SUPPORTED_ROLES.contains(candidate) ? candidate : null;
    }

    private String getJwtFromRequest(HttpServletRequest request) {
        String bearerToken = request.getHeader("Authorization");
        if (StringUtils.hasText(bearerToken) && bearerToken.startsWith("Bearer ")) {
            return bearerToken.substring(7);
        }
        return null;
    }
}


