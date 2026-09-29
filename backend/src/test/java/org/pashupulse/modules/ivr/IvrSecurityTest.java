package org.pashupulse.modules.ivr;

import com.fasterxml.jackson.databind.ObjectMapper;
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
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(IVRController.class)
@Import({SecurityConfig.class, JwtAuthenticationFilter.class})
@DisplayName("IVR Security & Session Authorization Tests")
class IvrSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private IVRGatewayService ivrGatewayService;

    @MockBean
    private JwtTokenProvider jwtTokenProvider;

    @MockBean
    private UserRepository userRepository;

    private final ObjectMapper objectMapper = new ObjectMapper();

    // A. Unauthenticated GET /api/v1/ivr/session/{sessionId} -> rejected (403 Forbidden)
    @Test
    @DisplayName("A. Unauthenticated request to /api/v1/ivr/session/{sessionId} is rejected (403 Forbidden)")
    void testUnauthenticatedGetSessionRejected() throws Exception {
        mockMvc.perform(get("/api/v1/ivr/session/session-123"))
                .andExpect(status().isForbidden());
    }

    // B. FARMER GET /api/v1/ivr/session/{sessionId} -> rejected (403 Forbidden)
    @Test
    @DisplayName("B. FARMER request to /api/v1/ivr/session/{sessionId} is rejected (403 Forbidden)")
    @WithMockUser(username = "9876543210", roles = {"FARMER"})
    void testFarmerGetSessionRejected() throws Exception {
        mockMvc.perform(get("/api/v1/ivr/session/session-123"))
                .andExpect(status().isForbidden());
    }

    // C. VET GET /api/v1/ivr/session/{sessionId} -> rejected (403 Forbidden)
    @Test
    @DisplayName("C. VET request to /api/v1/ivr/session/{sessionId} is rejected (403 Forbidden)")
    @WithMockUser(username = "vet-1", roles = {"VET"})
    void testVetGetSessionRejected() throws Exception {
        mockMvc.perform(get("/api/v1/ivr/session/session-123"))
                .andExpect(status().isForbidden());
    }

    // C2. PARAVET GET /api/v1/ivr/session/{sessionId} -> rejected (403 Forbidden)
    @Test
    @DisplayName("C2. PARAVET request to /api/v1/ivr/session/{sessionId} is rejected (403 Forbidden)")
    @WithMockUser(username = "paravet-1", roles = {"PARAVET"})
    void testParaVetGetSessionRejected() throws Exception {
        mockMvc.perform(get("/api/v1/ivr/session/session-123"))
                .andExpect(status().isForbidden());
    }

    // D. OFFICER GET /api/v1/ivr/session/{sessionId} -> allowed (200 OK)
    @Test
    @DisplayName("D. OFFICER request to /api/v1/ivr/session/{sessionId} is allowed (200 OK)")
    @WithMockUser(username = "officer-1", roles = {"OFFICER"})
    void testOfficerGetSessionAllowed() throws Exception {
        IVRSessionResponseDto dto = new IVRSessionResponseDto();
        dto.setSessionId("session-123");
        dto.setCallerPhone("9876543210");
        dto.setCurrentState("ANIMAL_SELECTION");
        when(ivrGatewayService.getSessionDto("session-123")).thenReturn(dto);

        mockMvc.perform(get("/api/v1/ivr/session/session-123"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.sessionId").value("session-123"))
                .andExpect(jsonPath("$.data.callerPhone").value("9876543210"))
                .andExpect(jsonPath("$.data.currentState").value("ANIMAL_SELECTION"));

        verify(ivrGatewayService).getSessionDto("session-123");
    }

    // E. ADMIN GET /api/v1/ivr/session/{sessionId} -> allowed (200 OK)
    @Test
    @DisplayName("E. ADMIN request to /api/v1/ivr/session/{sessionId} is allowed (200 OK)")
    @WithMockUser(username = "admin-1", roles = {"ADMIN"})
    void testAdminGetSessionAllowed() throws Exception {
        IVRSessionResponseDto dto = new IVRSessionResponseDto();
        dto.setSessionId("session-123");
        dto.setCallerPhone("9876543210");
        dto.setCurrentState("ANIMAL_SELECTION");
        when(ivrGatewayService.getSessionDto("session-123")).thenReturn(dto);

        mockMvc.perform(get("/api/v1/ivr/session/session-123"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.sessionId").value("session-123"));

        verify(ivrGatewayService).getSessionDto("session-123");
    }

    // F1. Unauthenticated POST /api/v1/ivr/session/start -> rejected (403 Forbidden)
    @Test
    @DisplayName("F1. Unauthenticated POST to /api/v1/ivr/session/start is rejected (403 Forbidden)")
    void testUnauthenticatedPostSessionStartRejected() throws Exception {
        IVRSessionStartRequest request = new IVRSessionStartRequest("9876543210", "mr");

        mockMvc.perform(post("/api/v1/ivr/session/start")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isForbidden());

        verify(ivrGatewayService, never()).startSession(any());
    }

    // F2. Unauthenticated POST /api/v1/ivr/session/input -> rejected (403 Forbidden)
    @Test
    @DisplayName("F2. Unauthenticated POST to /api/v1/ivr/session/input is rejected (403 Forbidden)")
    void testUnauthenticatedPostSessionInputRejected() throws Exception {
        IVRInputRequest request = new IVRInputRequest("session-start-001", "1");

        mockMvc.perform(post("/api/v1/ivr/session/input")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isForbidden());

        verify(ivrGatewayService, never()).processInput(any());
    }

    // F3. Unauthenticated POST /api/v1/ivr/session/end -> rejected (403 Forbidden)
    @Test
    @DisplayName("F3. Unauthenticated POST to /api/v1/ivr/session/end is rejected (403 Forbidden)")
    void testUnauthenticatedPostSessionEndRejected() throws Exception {
        mockMvc.perform(post("/api/v1/ivr/session/end")
                        .param("sessionId", "session-start-001"))
                .andExpect(status().isForbidden());

        verify(ivrGatewayService, never()).endSession(any());
    }

    // F4. Unauthenticated POST /api/v1/ivr/webhook -> rejected (403 Forbidden)
    @Test
    @DisplayName("F4. Unauthenticated POST to /api/v1/ivr/webhook is rejected (403 Forbidden)")
    void testUnauthenticatedPostWebhookRejected() throws Exception {
        IVRWebhookRequest request = new IVRWebhookRequest("LOCAL_MOCK", "call-001", "9876543210", "DTMF_INPUT", "1");

        mockMvc.perform(post("/api/v1/ivr/webhook")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isForbidden());

        verify(ivrGatewayService, never()).processWebhook(any());
    }

    // G1. FARMER POST /api/v1/ivr/session/start -> rejected (403 Forbidden)
    @Test
    @DisplayName("G1. FARMER POST to /api/v1/ivr/session/start is rejected (403 Forbidden)")
    @WithMockUser(username = "9876543210", roles = {"FARMER"})
    void testFarmerPostSessionStartRejected() throws Exception {
        IVRSessionStartRequest request = new IVRSessionStartRequest("9876543210", "mr");

        mockMvc.perform(post("/api/v1/ivr/session/start")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isForbidden());

        verify(ivrGatewayService, never()).startSession(any());
    }

    // G2. FARMER POST /api/v1/ivr/webhook -> rejected (403 Forbidden)
    @Test
    @DisplayName("G2. FARMER POST to /api/v1/ivr/webhook is rejected (403 Forbidden)")
    @WithMockUser(username = "9876543210", roles = {"FARMER"})
    void testFarmerPostWebhookRejected() throws Exception {
        IVRWebhookRequest request = new IVRWebhookRequest("LOCAL_MOCK", "call-001", "9876543210", "DTMF_INPUT", "1");

        mockMvc.perform(post("/api/v1/ivr/webhook")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isForbidden());

        verify(ivrGatewayService, never()).processWebhook(any());
    }

    // H1. OFFICER POST /api/v1/ivr/session/start -> allowed (200 OK)
    @Test
    @DisplayName("H1. OFFICER POST to /api/v1/ivr/session/start is allowed (200 OK)")
    @WithMockUser(username = "officer-1", roles = {"OFFICER"})
    void testOfficerPostSessionStartAllowed() throws Exception {
        IVRSessionStartRequest request = new IVRSessionStartRequest("9876543210", "mr");
        IVRSessionResponseDto dto = new IVRSessionResponseDto();
        dto.setSessionId("session-start-001");
        dto.setCallerPhone("9876543210");
        dto.setCurrentState("LANGUAGE_CONFIRMED");

        when(ivrGatewayService.startSession(any(IVRSessionStartRequest.class))).thenReturn(dto);

        mockMvc.perform(post("/api/v1/ivr/session/start")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.sessionId").value("session-start-001"));

        verify(ivrGatewayService).startSession(any(IVRSessionStartRequest.class));
    }

    // H2. ADMIN POST /api/v1/ivr/session/input -> allowed (200 OK)
    @Test
    @DisplayName("H2. ADMIN POST to /api/v1/ivr/session/input is allowed (200 OK)")
    @WithMockUser(username = "admin-1", roles = {"ADMIN"})
    void testAdminPostSessionInputAllowed() throws Exception {
        IVRInputRequest request = new IVRInputRequest("session-start-001", "1");
        IVRSessionResponseDto dto = new IVRSessionResponseDto();
        dto.setSessionId("session-start-001");
        dto.setCurrentState("SYMPTOM_SELECTION");

        when(ivrGatewayService.processInput(any(IVRInputRequest.class))).thenReturn(dto);

        mockMvc.perform(post("/api/v1/ivr/session/input")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        verify(ivrGatewayService).processInput(any(IVRInputRequest.class));
    }

    // H3. OFFICER POST /api/v1/ivr/webhook -> allowed (200 OK)
    @Test
    @DisplayName("H3. OFFICER POST to /api/v1/ivr/webhook is allowed (200 OK)")
    @WithMockUser(username = "officer-1", roles = {"OFFICER"})
    void testOfficerPostWebhookAllowed() throws Exception {
        IVRWebhookRequest request = new IVRWebhookRequest("LOCAL_MOCK", "call-001", "9876543210", "DTMF_INPUT", "1");
        IVRSessionResponseDto dto = new IVRSessionResponseDto();
        dto.setSessionId("session-webhook-001");
        dto.setStatus("IN_PROGRESS");

        when(ivrGatewayService.processWebhook(any(IVRWebhookRequest.class))).thenReturn(dto);

        mockMvc.perform(post("/api/v1/ivr/webhook")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        verify(ivrGatewayService).processWebhook(any(IVRWebhookRequest.class));
    }
}

