package org.pashupulse.modules.exotel;

import org.junit.jupiter.api.Test;
import org.pashupulse.config.JwtAuthenticationFilter;
import org.pashupulse.config.JwtTokenProvider;
import org.pashupulse.config.SecurityConfig;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(ExotelIVRController.class)
@Import({SecurityConfig.class, JwtAuthenticationFilter.class})
public class ExotelIVRControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private ExotelIVRService exotelIVRService;

    @MockBean
    private JwtTokenProvider jwtTokenProvider;

    @Test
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
    void testPassthru_InvalidParams_ReturnsHttp400() throws Exception {
        when(exotelIVRService.processPassthru(any(), any(), any(), any(), any(), any(), any()))
                .thenThrow(new IllegalArgumentException("Missing mandatory CallSid"));

        mockMvc.perform(get("/api/v1/exotel/ivr/passthru")
                        .param("CallFrom", "9876543210")
                        .param("digits", "1"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value("ERROR"))
                .andExpect(jsonPath("$.message").value("Missing mandatory CallSid"));
    }

    @Test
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

    @Test
    void testHealth_ReturnsHttp200AndAdapterInfo() throws Exception {
        mockMvc.perform(get("/api/v1/exotel/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"))
                .andExpect(jsonPath("$.service").value("pashupulse-exotel-ivr-adapter"))
                .andExpect(jsonPath("$.mode").value("REAL_EXOTEL_TRANSPORT"));
    }
}
