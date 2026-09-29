package org.pashupulse.modules.auth;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.pashupulse.common.exception.GlobalExceptionHandler;
import org.pashupulse.config.JwtTokenProvider;
import org.pashupulse.modules.user.Role;
import org.pashupulse.modules.user.User;
import org.pashupulse.modules.user.UserRepository;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@DisplayName("Login Account Enumeration & Rate Limiting Security Tests (LOW-03)")
class LoginSecurityTest {

    private MockMvc mockMvc;
    private final ObjectMapper objectMapper = new ObjectMapper();

    private UserRepository userRepository;
    private JwtTokenProvider jwtTokenProvider;
    private PasswordEncoder passwordEncoder;
    private MutableClock testClock;
    private LoginRateLimiter rateLimiter;
    private AuthService authService;
    private AuthController authController;

    private static final String EXISTING_MOBILE = "9876543210";
    private static final String CORRECT_PASSWORD = "correctPassword123!";
    private static final String WRONG_PASSWORD = "wrongPassword456#";
    private static final String NON_EXISTENT_MOBILE = "9999900000";

    static class MutableClock extends Clock {
        private Instant currentInstant;
        private final ZoneId zone = ZoneOffset.UTC;

        public MutableClock(Instant initialInstant) {
            this.currentInstant = initialInstant;
        }

        public void advance(Duration duration) {
            this.currentInstant = this.currentInstant.plus(duration);
        }

        @Override public ZoneId getZone() { return zone; }
        @Override public Clock withZone(ZoneId zone) { return this; }
        @Override public Instant instant() { return currentInstant; }
    }

    @BeforeEach
    void setUp() {
        userRepository = mock(UserRepository.class);
        jwtTokenProvider = mock(JwtTokenProvider.class);
        passwordEncoder = new BCryptPasswordEncoder();
        testClock = new MutableClock(Instant.parse("2026-09-25T10:00:00Z"));

        // Max 5 attempts, 15 minute (900 second) window
        rateLimiter = new LoginRateLimiter(testClock, 5, Duration.ofMinutes(15));
        authService = new AuthService(userRepository, passwordEncoder, jwtTokenProvider, rateLimiter);
        authController = new AuthController(authService);

        mockMvc = MockMvcBuilders
                .standaloneSetup(authController)
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();

        // Seed existing mock user
        User existingUser = new User();
        existingUser.setId(UUID.randomUUID());
        existingUser.setName("Ramesh Patil");
        existingUser.setMobile(EXISTING_MOBILE);
        existingUser.setEmail("farmer@pashu.in");
        existingUser.setPasswordHash(passwordEncoder.encode(CORRECT_PASSWORD));
        existingUser.setRole(Role.ROLE_FARMER);

        when(userRepository.findByMobile(EXISTING_MOBILE)).thenReturn(Optional.of(existingUser));
        when(userRepository.findByMobile(NON_EXISTENT_MOBILE)).thenReturn(Optional.empty());
        when(userRepository.findByEmail(anyString())).thenReturn(Optional.empty());
        when(jwtTokenProvider.generateToken(anyString(), anyString(), anyString())).thenReturn("mock.jwt.token.valid");
    }

    private LoginRequest createRequest(String identifier, String password) {
        LoginRequest req = new LoginRequest();
        req.setIdentifier(identifier);
        req.setPassword(password);
        return req;
    }

    // =========================================================================
    // PART A — LOGIN ENUMERATION DEFENSE TESTS
    // =========================================================================

    @Test
    @DisplayName("1. Unknown mobile + wrong password returns 401 with generic 'Invalid credentials'")
    void testUnknownMobile_ReturnsGeneric401() throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(createRequest(NON_EXISTENT_MOBILE, WRONG_PASSWORD))))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.error").value("Unauthorized"))
                .andExpect(jsonPath("$.message").value("Invalid credentials"))
                .andReturn();

        String body = result.getResponse().getContentAsString();
        assertFalse(body.contains("not found"), "Response must not leak user-not-found details");
        assertFalse(body.contains("No account"), "Response must not leak account existence");
    }

    @Test
    @DisplayName("2. Known mobile + wrong password returns identical 401 response shape and message")
    void testKnownMobileWrongPassword_ReturnsIdentical401() throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(createRequest(EXISTING_MOBILE, WRONG_PASSWORD))))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.error").value("Unauthorized"))
                .andExpect(jsonPath("$.message").value("Invalid credentials"))
                .andReturn();

        String body = result.getResponse().getContentAsString();
        assertFalse(body.contains("password"), "Response must not leak password-specific details");
        assertFalse(body.contains("Invalid password"), "Response must not reveal password-specific failure");
    }

    @Test
    @DisplayName("3. Unknown and Known mobile failures produce indistinguishable response payloads")
    void testFailureResponsesAreIndistinguishable() throws Exception {
        MvcResult unknownUserResult = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(createRequest(NON_EXISTENT_MOBILE, WRONG_PASSWORD))))
                .andExpect(status().isUnauthorized())
                .andReturn();

        // Advance clock slightly so rate limiter treats second call on different user independently
        testClock.advance(Duration.ofSeconds(1));

        MvcResult knownUserResult = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(createRequest(EXISTING_MOBILE, WRONG_PASSWORD))))
                .andExpect(status().isUnauthorized())
                .andReturn();

        // Parse JSON maps and remove dynamic timestamps to verify identical response shape
        var unknownMap = objectMapper.readValue(unknownUserResult.getResponse().getContentAsString(), java.util.Map.class);
        var knownMap = objectMapper.readValue(knownUserResult.getResponse().getContentAsString(), java.util.Map.class);

        assertEquals(unknownMap.get("status"), knownMap.get("status"));
        assertEquals(unknownMap.get("error"), knownMap.get("error"));
        assertEquals(unknownMap.get("message"), knownMap.get("message"));
        assertEquals(unknownMap.get("success"), knownMap.get("success"));
        assertEquals("Invalid credentials", unknownMap.get("message"));
    }

    // =========================================================================
    // PART B — RATE LIMITING TESTS
    // =========================================================================

    @Test
    @DisplayName("4. Failed login attempts below threshold (1-4) return 401 normally")
    void testFailedAttemptsBelowThreshold_Return401Normally() throws Exception {
        for (int i = 1; i <= 4; i++) {
            mockMvc.perform(post("/api/v1/auth/login")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(createRequest(EXISTING_MOBILE, WRONG_PASSWORD))))
                    .andExpect(status().isUnauthorized())
                    .andExpect(jsonPath("$.message").value("Invalid credentials"));
            testClock.advance(Duration.ofSeconds(2));
        }

        assertEquals(4, rateLimiter.getFailedAttempts(EXISTING_MOBILE));
    }

    @Test
    @DisplayName("5. Repeated failed attempts exceeding threshold (5th attempt onward) return HTTP 429")
    void testRepeatedFailedAttempts_TriggerRateLimit429() throws Exception {
        // First 5 failed attempts
        for (int i = 1; i <= 5; i++) {
            mockMvc.perform(post("/api/v1/auth/login")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(createRequest(EXISTING_MOBILE, WRONG_PASSWORD))))
                    .andExpect(status().isUnauthorized());
            testClock.advance(Duration.ofSeconds(1));
        }

        // 6th attempt (even with CORRECT password) is blocked by rate limit
        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(createRequest(EXISTING_MOBILE, CORRECT_PASSWORD))))
                .andExpect(status().isTooManyRequests())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.status").value(429))
                .andExpect(jsonPath("$.error").value("Too Many Requests"))
                .andExpect(jsonPath("$.message").value("Too many failed login attempts. Please try again later."));
    }

    @Test
    @DisplayName("6. Non-existent account also triggers 429 (does not reveal account existence)")
    void testNonExistentAccount_AlsoTriggersRateLimit() throws Exception {
        for (int i = 1; i <= 5; i++) {
            mockMvc.perform(post("/api/v1/auth/login")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(createRequest(NON_EXISTENT_MOBILE, WRONG_PASSWORD))))
                    .andExpect(status().isUnauthorized());
            testClock.advance(Duration.ofSeconds(1));
        }

        // 6th attempt on non-existent account returns 429 identical to existing account
        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(createRequest(NON_EXISTENT_MOBILE, WRONG_PASSWORD))))
                .andExpect(status().isTooManyRequests())
                .andExpect(jsonPath("$.status").value(429))
                .andExpect(jsonPath("$.message").value("Too many failed login attempts. Please try again later."));
    }

    @Test
    @DisplayName("7. Successful login resets the failed-attempt counter")
    void testSuccessfulLogin_ResetsFailedAttemptCounter() throws Exception {
        // 3 failed attempts
        for (int i = 1; i <= 3; i++) {
            mockMvc.perform(post("/api/v1/auth/login")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(createRequest(EXISTING_MOBILE, WRONG_PASSWORD))))
                    .andExpect(status().isUnauthorized());
            testClock.advance(Duration.ofSeconds(1));
        }
        assertEquals(3, rateLimiter.getFailedAttempts(EXISTING_MOBILE));

        // 4th attempt is successful
        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(createRequest(EXISTING_MOBILE, CORRECT_PASSWORD))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        // Counter is reset to 0
        assertEquals(0, rateLimiter.getFailedAttempts(EXISTING_MOBILE));

        // Farmer can now fail again up to threshold without immediate lockout
        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(createRequest(EXISTING_MOBILE, WRONG_PASSWORD))))
                .andExpect(status().isUnauthorized());
        assertEquals(1, rateLimiter.getFailedAttempts(EXISTING_MOBILE));
    }

    @Test
    @DisplayName("8. After window duration expires, login is allowed again (no permanent lockout)")
    void testRateLimitExpiresAfterWindowDuration() throws Exception {
        // Lock out account with 5 failed attempts
        for (int i = 1; i <= 5; i++) {
            mockMvc.perform(post("/api/v1/auth/login")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(createRequest(EXISTING_MOBILE, WRONG_PASSWORD))))
                    .andExpect(status().isUnauthorized());
            testClock.advance(Duration.ofSeconds(1));
        }

        // Verify account is blocked
        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(createRequest(EXISTING_MOBILE, CORRECT_PASSWORD))))
                .andExpect(status().isTooManyRequests());

        // Advance clock by 15 minutes + 1 second (past the 900s window)
        testClock.advance(Duration.ofSeconds(901));

        // Login with correct password now succeeds
        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(createRequest(EXISTING_MOBILE, CORRECT_PASSWORD))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    @DisplayName("9. Different identifiers do not share counters (isolation)")
    void testDifferentIdentifiers_DoNotShareRateLimitCounter() throws Exception {
        String otherMobile = "9111112222";
        User otherUser = new User();
        otherUser.setId(UUID.randomUUID());
        otherUser.setName("Other Farmer");
        otherUser.setMobile(otherMobile);
        otherUser.setPasswordHash(passwordEncoder.encode(CORRECT_PASSWORD));
        otherUser.setRole(Role.ROLE_FARMER);
        when(userRepository.findByMobile(otherMobile)).thenReturn(Optional.of(otherUser));

        // Lock out EXISTING_MOBILE with 5 failed attempts
        for (int i = 1; i <= 5; i++) {
            mockMvc.perform(post("/api/v1/auth/login")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(createRequest(EXISTING_MOBILE, WRONG_PASSWORD))))
                    .andExpect(status().isUnauthorized());
            testClock.advance(Duration.ofSeconds(1));
        }

        // otherMobile can still log in successfully
        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(createRequest(otherMobile, CORRECT_PASSWORD))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    @DisplayName("10. Rate-limit state cleanup purges expired entries and prevents memory leakage")
    void testCleanupExpiredEntries_PurgesStaleState() {
        rateLimiter.recordFailedAttempt("user-1", "127.0.0.1");
        rateLimiter.recordFailedAttempt("user-2", "127.0.0.1");
        assertEquals(3, rateLimiter.getActiveEntryCount(), "Should contain 2 identifier entries and 1 IP entry");

        // Advance clock past expiration window
        testClock.advance(Duration.ofMinutes(20));

        rateLimiter.cleanupExpiredEntries();
        assertEquals(0, rateLimiter.getActiveEntryCount(), "Expired entries must be purged completely");
    }

    // =========================================================================
    // PART C — REGRESSION TESTS
    // =========================================================================

    @Test
    @DisplayName("11. Valid login still returns 200 OK with valid JWT and user details")
    void testValidLogin_ReturnsJwtAndUserDetails() throws Exception {
        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(createRequest(EXISTING_MOBILE, CORRECT_PASSWORD))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.token").value("mock.jwt.token.valid"))
                .andExpect(jsonPath("$.data.targetRoute").value("/farmer"))
                .andExpect(jsonPath("$.data.user.name").value("Ramesh Patil"));
    }
}
