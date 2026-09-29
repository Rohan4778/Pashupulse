package org.pashupulse.config;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.pashupulse.common.api.HealthController;
import org.pashupulse.modules.user.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(HealthController.class)
@Import({SecurityConfig.class, JwtAuthenticationFilter.class})
@DisplayName("CORS Security & Origin Hardening Tests")
class CorsSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private CorsConfigurationSource corsConfigurationSource;

    @MockBean
    private JwtTokenProvider jwtTokenProvider;

    @MockBean
    private UserRepository userRepository;

    // A1. Approved development origin (Vite: localhost:5173) is allowed
    @Test
    @DisplayName("A1. Approved Vite dev server origin (http://localhost:5173) is allowed in preflight and GET")
    void testApprovedViteOriginAllowed() throws Exception {
        // Preflight OPTIONS
        mockMvc.perform(options("/api/v1/health")
                        .header("Origin", "http://localhost:5173")
                        .header("Access-Control-Request-Method", "GET"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:5173"))
                .andExpect(header().exists("Access-Control-Allow-Methods"));

        // Direct GET with Origin
        mockMvc.perform(get("/api/v1/health")
                        .header("Origin", "http://localhost:5173"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:5173"));
    }

    // A2. Approved loopback origin (127.0.0.1:5173) is allowed
    @Test
    @DisplayName("A2. Approved IPv4 loopback dev origin (http://127.0.0.1:5173) is allowed")
    void testApprovedLoopbackOriginAllowed() throws Exception {
        mockMvc.perform(options("/api/v1/health")
                        .header("Origin", "http://127.0.0.1:5173")
                        .header("Access-Control-Request-Method", "GET"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://127.0.0.1:5173"));
    }

    // A3. Approved private LAN development origins are allowed
    @Test
    @DisplayName("A3. Approved private LAN development origins (192.168.x.x, 10.x.x.x) are allowed")
    void testApprovedLanOriginsAllowed() throws Exception {
        mockMvc.perform(options("/api/v1/health")
                        .header("Origin", "http://192.168.1.100:5173")
                        .header("Access-Control-Request-Method", "GET"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://192.168.1.100:5173"));

        mockMvc.perform(options("/api/v1/health")
                        .header("Origin", "http://10.180.135.8:5173")
                        .header("Access-Control-Request-Method", "GET"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://10.180.135.8:5173"));
    }

    // B1. Arbitrary malicious origin is NOT allowed
    @Test
    @DisplayName("B1. Arbitrary malicious origin (https://malicious-site.com) is rejected (403 Forbidden)")
    void testMaliciousOriginRejected() throws Exception {
        // Preflight OPTIONS from untrusted origin is rejected
        mockMvc.perform(options("/api/v1/health")
                        .header("Origin", "https://malicious-site.com")
                        .header("Access-Control-Request-Method", "GET"))
                .andExpect(status().isForbidden())
                .andExpect(header().doesNotExist("Access-Control-Allow-Origin"));

        // GET from untrusted origin is rejected
        mockMvc.perform(get("/api/v1/health")
                        .header("Origin", "https://malicious-site.com"))
                .andExpect(status().isForbidden())
                .andExpect(header().doesNotExist("Access-Control-Allow-Origin"));
    }

    // B2. Domain spoofing attempts are NOT allowed
    @Test
    @DisplayName("B2. Subdomain and prefix spoofing attempts are rejected")
    void testSpoofedOriginsRejected() throws Exception {
        mockMvc.perform(options("/api/v1/health")
                        .header("Origin", "http://localhost.evil.com")
                        .header("Access-Control-Request-Method", "GET"))
                .andExpect(status().isForbidden())
                .andExpect(header().doesNotExist("Access-Control-Allow-Origin"));

        mockMvc.perform(options("/api/v1/health")
                        .header("Origin", "http://evil-localhost:5173")
                        .header("Access-Control-Request-Method", "GET"))
                .andExpect(status().isForbidden())
                .andExpect(header().doesNotExist("Access-Control-Allow-Origin"));
    }

    // C. Approved origin does not become unrestricted; wildcard '*' disallowed; credentials hardened
    @Test
    @DisplayName("C. Wildcard '*' is prohibited, credentials are disabled, and origins are strictly bounded")
    void testCorsConfigurationHardened() throws Exception {
        MockHttpServletRequest mockRequest = new MockHttpServletRequest();
        CorsConfiguration config = corsConfigurationSource.getCorsConfiguration(mockRequest);

        assertNotNull(config, "CORS configuration must exist for registered paths");

        // 1. Wildcard '*' MUST NOT be in allowed origin patterns
        List<String> patterns = config.getAllowedOriginPatterns();
        assertNotNull(patterns);
        assertFalse(patterns.contains("*"), "Wildcard '*' must NOT be in allowedOriginPatterns");

        // 2. AllowCredentials must be FALSE (stateless Bearer JWT architecture)
        assertEquals(Boolean.FALSE, config.getAllowCredentials(),
                "AllowCredentials must be false for stateless JWT REST API");

        // 3. Preflight response MUST NOT include Access-Control-Allow-Credentials: true
        mockMvc.perform(options("/api/v1/health")
                        .header("Origin", "http://localhost:5173")
                        .header("Access-Control-Request-Method", "GET"))
                .andExpect(status().isOk())
                .andExpect(header().doesNotExist("Access-Control-Allow-Credentials"));

        // 4. Preflight response MUST return the explicit approved origin, NEVER wildcard '*'
        mockMvc.perform(options("/api/v1/health")
                        .header("Origin", "http://localhost:5173")
                        .header("Access-Control-Request-Method", "GET"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:5173"));
    }

    // D. Existing frontend/browser authentication behavior remains compatible
    @Test
    @DisplayName("D. Authorization header is explicitly permitted for Bearer JWT transport")
    void testAuthorizationHeaderPermitted() throws Exception {
        mockMvc.perform(options("/api/v1/health")
                        .header("Origin", "http://localhost:5173")
                        .header("Access-Control-Request-Method", "GET")
                        .header("Access-Control-Request-Headers", "Authorization, Content-Type, Accept, X-Requested-With"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:5173"))
                .andExpect(header().string("Access-Control-Allow-Headers", org.hamcrest.Matchers.containsString("Authorization")));
    }

    // E. Capacitor Android and Native mobile behavior remains compatible
    @Test
    @DisplayName("E. Capacitor Android (https://localhost) and native requests remain compatible")
    void testCapacitorAndNativeCompatibility() throws Exception {
        // E1. Capacitor Android WebView scheme: https://localhost (from capacitor.config.ts androidScheme: 'https')
        mockMvc.perform(options("/api/v1/health")
                        .header("Origin", "https://localhost")
                        .header("Access-Control-Request-Method", "GET"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "https://localhost"));

        // E2. Capacitor native custom scheme: capacitor://localhost
        mockMvc.perform(options("/api/v1/health")
                        .header("Origin", "capacitor://localhost")
                        .header("Access-Control-Request-Method", "GET"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "capacitor://localhost"));

        // E3. Native mobile HTTP client requests (OkHttp / Capacitor native bridge with no Origin header)
        mockMvc.perform(get("/api/v1/health"))
                .andExpect(status().isOk())
                .andExpect(header().doesNotExist("Access-Control-Allow-Origin"));
    }
}

