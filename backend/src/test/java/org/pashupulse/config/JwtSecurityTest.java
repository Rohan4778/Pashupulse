package org.pashupulse.config;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import jakarta.servlet.ServletException;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockFilterChain;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.util.ReflectionTestUtils;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

@DisplayName("JWT Role Claim Hardening & Security Tests")
class JwtSecurityTest {

    private static final String TEST_SECRET = "pashupulse-test-secret-key-that-is-at-least-256-bits-long-for-hmac-sha-256!";
    private static final long DEFAULT_EXPIRATION_MS = 3600000L; // 1 hour

    private JwtTokenProvider tokenProvider;
    private JwtAuthenticationFilter filter;

    @BeforeEach
    void setUp() {
        tokenProvider = new JwtTokenProvider();
        ReflectionTestUtils.setField(tokenProvider, "jwtSecret", TEST_SECRET);
        ReflectionTestUtils.setField(tokenProvider, "jwtExpirationMs", DEFAULT_EXPIRATION_MS);

        filter = new JwtAuthenticationFilter(tokenProvider);
        SecurityContextHolder.clearContext();
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    private String buildToken(String userId, String role, String name, long expirationMs) {
        Date now = new Date();
        Date expiry = new Date(now.getTime() + expirationMs);
        var builder = Jwts.builder()
                .subject(userId)
                .issuedAt(now)
                .expiration(expiry)
                .signWith(Keys.hmacShaKeyFor(TEST_SECRET.getBytes(StandardCharsets.UTF_8)));

        if (role != null) {
            builder.claim("role", role);
        }
        if (name != null) {
            builder.claim("name", name);
        }
        return builder.compact();
    }

    private void executeFilterWithBearerToken(String token) throws ServletException, IOException {
        MockHttpServletRequest request = new MockHttpServletRequest();
        if (token != null) {
            request.addHeader("Authorization", "Bearer " + token);
        }
        MockHttpServletResponse response = new MockHttpServletResponse();
        MockFilterChain filterChain = new MockFilterChain();
        filter.doFilter(request, response, filterChain);
    }

    // A. Valid FARMER token -> authenticated ROLE_FARMER
    @Test
    @DisplayName("A. Valid FARMER token produces authenticated ROLE_FARMER context")
    void testValidFarmerTokenAuthenticates() throws Exception {
        String userId = UUID.randomUUID().toString();
        String token = buildToken(userId, "FARMER", "Ramesh Farmer", DEFAULT_EXPIRATION_MS);

        executeFilterWithBearerToken(token);

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        assertNotNull(auth, "Authentication must not be null for valid FARMER token");
        assertTrue(auth.isAuthenticated());
        assertEquals(userId, auth.getPrincipal());
        assertEquals("ROLE_FARMER", auth.getAuthorities().iterator().next().getAuthority());
    }

    // B. Valid VET token -> authenticated ROLE_VET
    @Test
    @DisplayName("B. Valid VET token produces authenticated ROLE_VET context")
    void testValidVetTokenAuthenticates() throws Exception {
        String userId = UUID.randomUUID().toString();
        String token = buildToken(userId, "VET", "Dr. Sunita Vet", DEFAULT_EXPIRATION_MS);

        executeFilterWithBearerToken(token);

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        assertNotNull(auth, "Authentication must not be null for valid VET token");
        assertTrue(auth.isAuthenticated());
        assertEquals(userId, auth.getPrincipal());
        assertEquals("ROLE_VET", auth.getAuthorities().iterator().next().getAuthority());
    }

    // C. Valid OFFICER token -> authenticated ROLE_OFFICER
    @Test
    @DisplayName("C. Valid OFFICER token produces authenticated ROLE_OFFICER context")
    void testValidOfficerTokenAuthenticates() throws Exception {
        String userId = UUID.randomUUID().toString();
        String token = buildToken(userId, "OFFICER", "Officer Deshmukh", DEFAULT_EXPIRATION_MS);

        executeFilterWithBearerToken(token);

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        assertNotNull(auth, "Authentication must not be null for valid OFFICER token");
        assertTrue(auth.isAuthenticated());
        assertEquals(userId, auth.getPrincipal());
        assertEquals("ROLE_OFFICER", auth.getAuthorities().iterator().next().getAuthority());
    }

    // D. Valid ADMIN token -> authenticated ROLE_ADMIN
    @Test
    @DisplayName("D. Valid ADMIN token produces authenticated ROLE_ADMIN context")
    void testValidAdminTokenAuthenticates() throws Exception {
        String userId = UUID.randomUUID().toString();
        String token = buildToken(userId, "ADMIN", "System Admin", DEFAULT_EXPIRATION_MS);

        executeFilterWithBearerToken(token);

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        assertNotNull(auth, "Authentication must not be null for valid ADMIN token");
        assertTrue(auth.isAuthenticated());
        assertEquals(userId, auth.getPrincipal());
        assertEquals("ROLE_ADMIN", auth.getAuthorities().iterator().next().getAuthority());
    }

    // E. Signed JWT with missing role claim -> NOT authenticated (never ROLE_ANONYMOUS)
    @Test
    @DisplayName("E. Signed JWT with missing role claim must NOT authenticate or assign ROLE_ANONYMOUS")
    void testSignedJwtWithMissingRoleClaimNotAuthenticated() throws Exception {
        String userId = UUID.randomUUID().toString();
        String tokenWithoutRole = buildToken(userId, null, "No Role User", DEFAULT_EXPIRATION_MS);

        assertTrue(tokenProvider.validateToken(tokenWithoutRole), "Token itself is cryptographically valid");

        executeFilterWithBearerToken(tokenWithoutRole);

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        assertNull(auth, "SecurityContext must remain null when role claim is missing");
    }

    // F. Signed JWT with blank role claim -> NOT authenticated
    @Test
    @DisplayName("F. Signed JWT with blank or whitespace role claim must NOT authenticate")
    void testSignedJwtWithBlankRoleClaimNotAuthenticated() throws Exception {
        String userId = UUID.randomUUID().toString();

        String emptyRoleToken = buildToken(userId, "", "Empty Role User", DEFAULT_EXPIRATION_MS);
        executeFilterWithBearerToken(emptyRoleToken);
        assertNull(SecurityContextHolder.getContext().getAuthentication(), "Empty role string must not authenticate");

        SecurityContextHolder.clearContext();

        String whitespaceRoleToken = buildToken(userId, "   ", "Whitespace Role User", DEFAULT_EXPIRATION_MS);
        executeFilterWithBearerToken(whitespaceRoleToken);
        assertNull(SecurityContextHolder.getContext().getAuthentication(), "Whitespace role string must not authenticate");
    }

    // G. Signed JWT with unknown role (e.g. SUPERADMIN, HACKER) -> NOT authenticated
    @Test
    @DisplayName("G. Signed JWT with unknown role such as SUPERADMIN or ANONYMOUS must NOT authenticate")
    void testSignedJwtWithUnknownRoleRejected() throws Exception {
        String userId = UUID.randomUUID().toString();

        String superAdminToken = buildToken(userId, "SUPERADMIN", "Fake SuperAdmin", DEFAULT_EXPIRATION_MS);
        executeFilterWithBearerToken(superAdminToken);
        assertNull(SecurityContextHolder.getContext().getAuthentication(), "SUPERADMIN is not a supported role");

        SecurityContextHolder.clearContext();

        String anonymousToken = buildToken(userId, "ROLE_ANONYMOUS", "Anon User", DEFAULT_EXPIRATION_MS);
        executeFilterWithBearerToken(anonymousToken);
        assertNull(SecurityContextHolder.getContext().getAuthentication(), "ROLE_ANONYMOUS token must not be trusted");

        SecurityContextHolder.clearContext();

        String hackerToken = buildToken(userId, "HACKER", "Attacker", DEFAULT_EXPIRATION_MS);
        executeFilterWithBearerToken(hackerToken);
        assertNull(SecurityContextHolder.getContext().getAuthentication(), "HACKER is not a supported role");
    }

    // H. Existing valid JWT behavior remains unchanged (with ROLE_ prefix or without, PARAVET)
    @Test
    @DisplayName("H. Existing valid JWT behavior remains unchanged for prefixed and non-prefixed roles")
    void testExistingValidJwtBehaviorPreserved() throws Exception {
        String userId = UUID.randomUUID().toString();

        // 1. Using tokenProvider.generateToken with standard prefixed role
        String token1 = tokenProvider.generateToken(userId, "ROLE_FARMER", "Ramesh Patil");
        executeFilterWithBearerToken(token1);
        Authentication auth1 = SecurityContextHolder.getContext().getAuthentication();
        assertNotNull(auth1);
        assertTrue(auth1.isAuthenticated());
        assertEquals("ROLE_FARMER", auth1.getAuthorities().iterator().next().getAuthority());

        SecurityContextHolder.clearContext();

        // 2. PARAVET role support
        String token2 = tokenProvider.generateToken(userId, "ROLE_PARAVET", "ParaVet Anil");
        executeFilterWithBearerToken(token2);
        Authentication auth2 = SecurityContextHolder.getContext().getAuthentication();
        assertNotNull(auth2);
        assertEquals("ROLE_PARAVET", auth2.getAuthorities().iterator().next().getAuthority());

        SecurityContextHolder.clearContext();

        // 3. Lowercase non-prefixed role
        String token3 = buildToken(userId, "farmer", "Lowercase Farmer", DEFAULT_EXPIRATION_MS);
        executeFilterWithBearerToken(token3);
        Authentication auth3 = SecurityContextHolder.getContext().getAuthentication();
        assertNotNull(auth3);
        assertEquals("ROLE_FARMER", auth3.getAuthorities().iterator().next().getAuthority());
    }

    // I. Expired token remains rejected
    @Test
    @DisplayName("I. Expired token is rejected and does not authenticate")
    void testExpiredTokenRejected() throws Exception {
        String userId = UUID.randomUUID().toString();
        // Negative expiration time means expired in the past
        String expiredToken = buildToken(userId, "FARMER", "Expired Farmer", -60000L);

        assertFalse(tokenProvider.validateToken(expiredToken), "validateToken must return false for expired token");

        executeFilterWithBearerToken(expiredToken);
        assertNull(SecurityContextHolder.getContext().getAuthentication(), "Expired token must not establish authentication");
    }

    // J. Malformed token remains rejected
    @Test
    @DisplayName("J. Malformed or tamper-corrupted token is rejected")
    void testMalformedTokenRejected() throws Exception {
        assertFalse(tokenProvider.validateToken("not.a.valid.jwt"));
        assertFalse(tokenProvider.validateToken("eyJhbGciOiJIUzI1NiJ9.corrupted.token"));

        executeFilterWithBearerToken("not.a.valid.jwt");
        assertNull(SecurityContextHolder.getContext().getAuthentication());

        SecurityContextHolder.clearContext();

        executeFilterWithBearerToken("corrupted.payload.signature");
        assertNull(SecurityContextHolder.getContext().getAuthentication());
    }
}

