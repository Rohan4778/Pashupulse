package org.pashupulse.modules.exotel;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.pashupulse.config.JwtAuthenticationFilter;
import org.pashupulse.config.JwtTokenProvider;
import org.pashupulse.config.SecurityConfig;
import org.pashupulse.modules.user.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(ExotelIVRController.class)
@Import({SecurityConfig.class, JwtAuthenticationFilter.class})
@DisplayName("Exotel IVR Controller & Webhook Security Tests")
public class ExotelIVRControllerTest {

    private static final String TEST_WEBHOOK_TOKEN = "test-exotel-webhook-token-xyz-12345";

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private ExotelIVRService exotelIVRService;

    @MockBean
    private ExotelProperties exotelProperties;

    @MockBean
    private JwtTokenProvider jwtTokenProvider;

    @MockBean
    private UserRepository userRepository;

    @BeforeEach
    void setUp() {
        when(exotelProperties.getWebhookToken()).thenReturn(TEST_WEBHOOK_TOKEN);
    }

    // ========================================================
    // A. Missing token -> 401 Unauthorized
    // ========================================================
    @Test
    @DisplayName("A. Passthru without X-Exotel-Token header returns HTTP 401 Unauthorized")
    void testPassthru_MissingToken_ReturnsHttp401() throws Exception {
        mockMvc.perform(get("/api/v1/exotel/ivr/passthru")
                        .param("CallSid", "call_test_01")
                        .param("CallFrom", "9876543210")
                        .param("digits", "1")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value("UNAUTHORIZED"))
                .andExpect(jsonPath("$.message").value("Unauthorized Exotel webhook request"));

        verify(exotelIVRService, never()).processPassthru(any(), any(), any(), any(), any(), any(), any());
    }

    // ========================================================
    // B. Invalid token -> 401 Unauthorized
    // ========================================================
    @Test
    @DisplayName("B. Passthru with wrong X-Exotel-Token header returns HTTP 401 Unauthorized")
    void testPassthru_WrongToken_ReturnsHttp401() throws Exception {
        mockMvc.perform(get("/api/v1/exotel/ivr/passthru")
                        .header("X-Exotel-Token", "wrong-secret-token")
                        .param("CallSid", "call_test_02")
                        .param("CallFrom", "9876543210")
                        .param("digits", "1")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value("UNAUTHORIZED"))
                .andExpect(jsonPath("$.message").value("Unauthorized Exotel webhook request"));

        verify(exotelIVRService, never()).processPassthru(any(), any(), any(), any(), any(), any(), any());
    }

    // ========================================================
    // C. Correct token -> 200 OK & passthru processing succeeds
    // ========================================================
    @Test
    @DisplayName("C. Passthru with correct X-Exotel-Token header returns HTTP 200 OK")
    void testPassthru_Success_DefaultStageMenu_ReturnsHttp200AndJson() throws Exception {
        ExotelPassthruResponseDto mockResp = new ExotelPassthruResponseDto(
                "SUCCESS",
                "call_test_99",
                "exotel-call_test_99-stage-menu-1",
                "1",
                "REPORT_DISEASE",
                "ivr_sess_001",
                "Linked to session"
        );
        mockResp.setStage("menu");
        mockResp.setCurrentState("ANIMAL_SELECTION");

        when(exotelIVRService.processPassthru(any(), any(), any(), any(), any(), any(), any()))
                .thenReturn(mockResp);

        mockMvc.perform(get("/api/v1/exotel/ivr/passthru")
                        .header("X-Exotel-Token", TEST_WEBHOOK_TOKEN)
                        .param("CallSid", "call_test_99")
                        .param("CallFrom", "9876543210")
                        .param("digits", "1")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.status").value("SUCCESS"))
                .andExpect(jsonPath("$.callSid").value("call_test_99"))
                .andExpect(jsonPath("$.stage").value("menu"))
                .andExpect(jsonPath("$.currentState").value("ANIMAL_SELECTION"))
                .andExpect(jsonPath("$.action").value("REPORT_DISEASE"))
                .andExpect(jsonPath("$.sessionId").value("ivr_sess_001"));
    }

    @Test
    @DisplayName("C2. Passthru with correct token and explicit stage confirm returns HTTP 200 OK")
    void testPassthru_Success_WithExplicitStageConfirm_ReturnsHttp200() throws Exception {
        ExotelPassthruResponseDto mockResp = new ExotelPassthruResponseDto(
                "SUCCESS",
                "call_test_confirm",
                "exotel-call_test_confirm-stage-confirm-1",
                "1",
                "CONFIRMED_AND_SUBMITTED",
                "ivr_sess_001",
                "Confirmed and submitted"
        );
        mockResp.setStage("confirm");
        mockResp.setCurrentState("COMPLETED");
        mockResp.setCaseNumber("CAS-2026-9999");

        when(exotelIVRService.processPassthru(any(), any(), any(), any(), any(), any(), any()))
                .thenReturn(mockResp);

        mockMvc.perform(get("/api/v1/exotel/ivr/passthru")
                        .header("X-Exotel-Token", TEST_WEBHOOK_TOKEN)
                        .param("CallSid", "call_test_confirm")
                        .param("CallFrom", "9876543210")
                        .param("stage", "confirm")
                        .param("digits", "1")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.status").value("SUCCESS"))
                .andExpect(jsonPath("$.callSid").value("call_test_confirm"))
                .andExpect(jsonPath("$.stage").value("confirm"))
                .andExpect(jsonPath("$.currentState").value("COMPLETED"))
                .andExpect(jsonPath("$.caseNumber").value("CAS-2026-9999"));
    }

    @Test
    @DisplayName("C3. Passthru with correct token and capital digits returns HTTP 200 OK")
    void testPassthru_WithCapitalDigitsAndStageAnimal_ReturnsHttp200() throws Exception {
        ExotelPassthruResponseDto mockResp = new ExotelPassthruResponseDto(
                "SUCCESS",
                "call_ex_101",
                "exotel-call_ex_101-stage-animal-1",
                "1",
                "SELECT_ANIMAL",
                "ivr_sess_001",
                "Animal selected"
        );
        mockResp.setStage("animal");
        mockResp.setCurrentState("SYMPTOM_SELECTION");

        when(exotelIVRService.processPassthru(
                org.mockito.ArgumentMatchers.eq("call_ex_101"),
                org.mockito.ArgumentMatchers.eq("9876543210"),
                any(),
                any(),
                org.mockito.ArgumentMatchers.eq("1"),
                any(),
                org.mockito.ArgumentMatchers.eq("animal")
        )).thenReturn(mockResp);

        mockMvc.perform(get("/api/v1/exotel/ivr/passthru")
                        .header("X-Exotel-Token", TEST_WEBHOOK_TOKEN)
                        .param("CallSid", "call_ex_101")
                        .param("CallFrom", "9876543210")
                        .param("stage", "animal")
                        .param("Digits", "1")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.status").value("SUCCESS"))
                .andExpect(jsonPath("$.callSid").value("call_ex_101"))
                .andExpect(jsonPath("$.stage").value("animal"))
                .andExpect(jsonPath("$.normalizedDigits").value("1"))
                .andExpect(jsonPath("$.action").value("SELECT_ANIMAL"))
                .andExpect(jsonPath("$.currentState").value("SYMPTOM_SELECTION"));
    }

    // ========================================================
    // D. Health endpoint remains public without token
    // ========================================================
    @Test
    @DisplayName("D. Health endpoint (/api/v1/exotel/health) without token returns HTTP 200 OK")
    void testHealth_ReturnsHttp200AndAdapterInfo() throws Exception {
        mockMvc.perform(get("/api/v1/exotel/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"))
                .andExpect(jsonPath("$.service").value("pashupulse-exotel-ivr-adapter"))
                .andExpect(jsonPath("$.mode").value("REAL_EXOTEL_TRANSPORT"));
    }

    // ========================================================
    // E. Token is never leaked in response body or error message
    // ========================================================
    @Test
    @DisplayName("E. Webhook token is never included in response body or error message")
    void testTokenNeverExposedInResponseBody() throws Exception {
        String responseContent = mockMvc.perform(get("/api/v1/exotel/ivr/passthru")
                        .header("X-Exotel-Token", "wrong-attempted-token")
                        .param("CallSid", "call_test_leak_check")
                        .param("CallFrom", "9876543210")
                        .param("digits", "1"))
                .andExpect(status().isUnauthorized())
                .andReturn().getResponse().getContentAsString();

        org.junit.jupiter.api.Assertions.assertFalse(
                responseContent.contains(TEST_WEBHOOK_TOKEN),
                "Response must not leak the expected configured webhook token"
        );
        org.junit.jupiter.api.Assertions.assertFalse(
                responseContent.contains("wrong-attempted-token"),
                "Response must not echo the attempted token"
        );
    }

    // ========================================================
    // F. Fail closed: Unconfigured token in environment -> 401
    // ========================================================
    @Test
    @DisplayName("F. Fail-closed: Unconfigured webhook token in environment returns HTTP 401")
    void testPassthru_UnconfiguredToken_FailsClosedReturnsHttp401() throws Exception {
        when(exotelProperties.getWebhookToken()).thenReturn(null);

        mockMvc.perform(get("/api/v1/exotel/ivr/passthru")
                        .header("X-Exotel-Token", "any-token")
                        .param("CallSid", "call_test_fail_closed")
                        .param("CallFrom", "9876543210")
                        .param("digits", "1"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value("UNAUTHORIZED"));

        // Also test empty string configured
        when(exotelProperties.getWebhookToken()).thenReturn("   ");

        mockMvc.perform(get("/api/v1/exotel/ivr/passthru")
                        .header("X-Exotel-Token", "any-token")
                        .param("CallSid", "call_test_fail_closed")
                        .param("CallFrom", "9876543210")
                        .param("digits", "1"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value("UNAUTHORIZED"));
    }

    // ========================================================
    // G. Invalid parameter handling with valid authentication
    // ========================================================
    @Test
    @DisplayName("G. Valid token with invalid params returns HTTP 400 Bad Request")
    void testPassthru_InvalidParams_ReturnsHttp400() throws Exception {
        when(exotelIVRService.processPassthru(any(), any(), any(), any(), any(), any(), any()))
                .thenThrow(new IllegalArgumentException("Missing mandatory CallSid"));

        mockMvc.perform(get("/api/v1/exotel/ivr/passthru")
                        .header("X-Exotel-Token", TEST_WEBHOOK_TOKEN)
                        .param("CallFrom", "9876543210")
                        .param("digits", "1"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value("ERROR"))
                .andExpect(jsonPath("$.message").value("Missing mandatory CallSid"));
    }

    // ========================================================
    // H. Arbitrary /api/v1/exotel/* endpoints are NOT public
    // ========================================================
    @Test
    @DisplayName("H. Arbitrary /api/v1/exotel/* endpoints require authentication (403 Forbidden)")
    void testArbitraryExotelSubpath_IsNotPublic() throws Exception {
        mockMvc.perform(get("/api/v1/exotel/admin"))
                .andExpect(status().isForbidden());
    }
}
