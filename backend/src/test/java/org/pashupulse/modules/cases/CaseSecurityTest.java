package org.pashupulse.modules.cases;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.pashupulse.common.exception.BadRequestException;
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

import java.util.List;
import java.util.Map;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(CaseController.class)
@Import({SecurityConfig.class, JwtAuthenticationFilter.class})
@DisplayName("Case Security & Role Authorization Tests")
class CaseSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private CaseService caseService;

    @MockBean
    private JwtTokenProvider jwtTokenProvider;

    @MockBean
    private UserRepository userRepository;

    private final ObjectMapper objectMapper = new ObjectMapper();

    // A. FARMER cannot PATCH /api/v1/cases/{id}/status (403 Forbidden)
    @Test
    @DisplayName("A. FARMER cannot PATCH /api/v1/cases/{id}/status (403 Forbidden)")
    @WithMockUser(username = "9876543210", roles = {"FARMER"})
    void testFarmerCannotPatchCaseStatus() throws Exception {
        Map<String, String> payload = Map.of(
                "status", "resolved",
                "clinicalNotes", "Attempted farmer modification"
        );

        mockMvc.perform(patch("/api/v1/cases/CAS-101/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(payload)))
                .andExpect(status().isForbidden());
    }

    // B. VET can perform the authorized case status operation (200 OK)
    @Test
    @DisplayName("B. VET can perform the authorized case status operation (200 OK)")
    @WithMockUser(username = "vet-1", roles = {"VET"})
    void testVetCanPatchCaseStatus() throws Exception {
        SurveillanceCase sc = new SurveillanceCase();
        sc.setId("CAS-101");
        sc.setStatus("under_review");
        sc.setClinicalNotes("Vet clinical note");

        when(caseService.updateCaseStatus(eq("CAS-101"), eq("under_review"), eq("Vet clinical note")))
                .thenReturn(sc);

        Map<String, String> payload = Map.of(
                "status", "under_review",
                "clinicalNotes", "Vet clinical note"
        );

        mockMvc.perform(patch("/api/v1/cases/CAS-101/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(payload)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.status").value("under_review"));
    }

    // C. OFFICER can perform the authorized case status operation (200 OK)
    @Test
    @DisplayName("C. OFFICER can perform the authorized case status operation (200 OK)")
    @WithMockUser(username = "officer-1", roles = {"OFFICER"})
    void testOfficerCanPatchCaseStatus() throws Exception {
        SurveillanceCase sc = new SurveillanceCase();
        sc.setId("CAS-101");
        sc.setStatus("resolved");

        when(caseService.updateCaseStatus(eq("CAS-101"), eq("resolved"), any()))
                .thenReturn(sc);

        Map<String, String> payload = Map.of(
                "status", "resolved",
                "clinicalNotes", "Officer reviewed and closed"
        );

        mockMvc.perform(patch("/api/v1/cases/CAS-101/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(payload)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.status").value("resolved"));
    }

    // C2. ADMIN can perform the authorized case status operation (200 OK)
    @Test
    @DisplayName("C2. ADMIN can perform the authorized case status operation (200 OK)")
    @WithMockUser(username = "admin-1", roles = {"ADMIN"})
    void testAdminCanPatchCaseStatus() throws Exception {
        SurveillanceCase sc = new SurveillanceCase();
        sc.setId("CAS-101");
        sc.setStatus("resolved");

        when(caseService.updateCaseStatus(eq("CAS-101"), eq("resolved"), any()))
                .thenReturn(sc);

        Map<String, String> payload = Map.of(
                "status", "resolved"
        );

        mockMvc.perform(patch("/api/v1/cases/CAS-101/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(payload)))
                .andExpect(status().isOk());
    }

    // D. Existing case state-transition validation still works (bad request propagates)
    @Test
    @DisplayName("D. Existing case state-transition validation rejects invalid transitions (400 Bad Request)")
    @WithMockUser(username = "vet-1", roles = {"VET"})
    void testInvalidStateTransitionReturnsBadRequest() throws Exception {
        when(caseService.updateCaseStatus(eq("CAS-101"), eq("invalid_state"), any()))
                .thenThrow(new BadRequestException("Invalid case status 'invalid_state'"));

        Map<String, String> payload = Map.of("status", "invalid_state");

        mockMvc.perform(patch("/api/v1/cases/CAS-101/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(payload)))
                .andExpect(status().isBadRequest());
    }

    // E. Existing farmer READ behavior remains unchanged (GET /api/v1/cases and GET /api/v1/cases/{id})
    @Test
    @DisplayName("E. Existing farmer READ behavior remains accessible (GET /api/v1/cases and GET /api/v1/cases/{id})")
    @WithMockUser(username = "9876543210", roles = {"FARMER"})
    void testFarmerCanReadCases() throws Exception {
        SurveillanceCase sc = new SurveillanceCase();
        sc.setId("CAS-101");
        sc.setCaseNumber("CAS-101");
        sc.setStatus("pending");

        when(caseService.getAllCases()).thenReturn(List.of(sc));
        when(caseService.getCaseById("CAS-101")).thenReturn(sc);

        mockMvc.perform(get("/api/v1/cases"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data[0].id").value("CAS-101"));

        mockMvc.perform(get("/api/v1/cases/CAS-101"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.id").value("CAS-101"));
    }

    // F. Unauthenticated request remains rejected
    @Test
    @DisplayName("F. Unauthenticated request to mutate case status is rejected (403 Forbidden)")
    void testUnauthenticatedPatchCaseStatusRejected() throws Exception {
        Map<String, String> payload = Map.of("status", "resolved");

        mockMvc.perform(patch("/api/v1/cases/CAS-101/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(payload)))
                .andExpect(status().isForbidden());
    }

    // F2. Unauthenticated request to read cases is rejected
    @Test
    @DisplayName("F2. Unauthenticated request to read cases is rejected (403 Forbidden)")
    void testUnauthenticatedGetCasesRejected() throws Exception {
        mockMvc.perform(get("/api/v1/cases"))
                .andExpect(status().isForbidden());
    }
}

