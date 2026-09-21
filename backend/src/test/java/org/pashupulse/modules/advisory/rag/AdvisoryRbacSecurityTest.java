package org.pashupulse.modules.advisory.rag;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.pashupulse.config.JwtAuthenticationFilter;
import org.pashupulse.config.JwtTokenProvider;
import org.pashupulse.config.SecurityConfig;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(AdvisoryIntelligenceController.class)
@Import({SecurityConfig.class, JwtAuthenticationFilter.class})
class AdvisoryRbacSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private AdvisoryGenerationService advisoryGenerationService;

    @MockBean
    private JwtTokenProvider jwtTokenProvider;

    @MockBean
    private org.pashupulse.modules.user.UserRepository userRepository;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Test
    @DisplayName("Farmer can access /api/v1/advisory/farmer")
    @WithMockUser(username = "9876543210", roles = {"FARMER"})
    void testFarmerCanAccessFarmerAdvisory() throws Exception {
        when(advisoryGenerationService.generateFarmerAdvisory(any())).thenReturn(new GeneratedAdvisoryDto());

        mockMvc.perform(post("/api/v1/advisory/farmer")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"species\":\"cow\",\"symptoms\":[\"fever\"]}"))
                .andExpect(status().isOk());
    }

    @Test
    @DisplayName("Farmer is blocked from /api/v1/advisory/officer (403 Forbidden)")
    @WithMockUser(username = "9876543210", roles = {"FARMER"})
    void testFarmerBlockedFromOfficerAdvisory() throws Exception {
        mockMvc.perform(post("/api/v1/advisory/officer")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"district\":\"Satara\"}"))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("Farmer is blocked from /api/v1/advisory/vet (403 Forbidden)")
    @WithMockUser(username = "9876543210", roles = {"FARMER"})
    void testFarmerBlockedFromVetAdvisory() throws Exception {
        mockMvc.perform(post("/api/v1/advisory/vet")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"caseId\":\"CAS-1055\"}"))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("Vet can access /api/v1/advisory/vet")
    @WithMockUser(username = "9876543211", roles = {"VET"})
    void testVetCanAccessVetAdvisory() throws Exception {
        when(advisoryGenerationService.generateVetSummary(any(), any(), any())).thenReturn(new GeneratedAdvisoryDto());

        mockMvc.perform(post("/api/v1/advisory/vet")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"caseId\":\"CAS-1055\"}"))
                .andExpect(status().isOk());
    }

    @Test
    @DisplayName("Vet is blocked from /api/v1/advisory/officer (403 Forbidden)")
    @WithMockUser(username = "9876543211", roles = {"VET"})
    void testVetBlockedFromOfficerAdvisory() throws Exception {
        mockMvc.perform(post("/api/v1/advisory/officer")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"district\":\"Satara\"}"))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("Officer can access /api/v1/advisory/officer")
    @WithMockUser(username = "9876543212", roles = {"OFFICER"})
    void testOfficerCanAccessOfficerAdvisory() throws Exception {
        when(advisoryGenerationService.generateOfficerAdvisory(any(), any())).thenReturn(new GeneratedAdvisoryDto());

        mockMvc.perform(post("/api/v1/advisory/officer")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"district\":\"Satara\"}"))
                .andExpect(status().isOk());
    }
}
