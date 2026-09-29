package org.pashupulse.modules.advisory;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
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
import java.util.Optional;

import static org.hamcrest.Matchers.startsWith;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(AdvisoryController.class)
@Import({SecurityConfig.class, JwtAuthenticationFilter.class})
@DisplayName("Step 14.3 / HIGH-02: Advisory Mass-Assignment & Entity ID Overwrite Defense Tests")
class AdvisorySecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private AdvisoryRepository advisoryRepository;

    @MockBean
    private JwtTokenProvider jwtTokenProvider;

    @MockBean
    private UserRepository userRepository;

    // --- ID Overwrite Defense Tests ---

    @Test
    @DisplayName("Advisory POST with existing ID ignores client ID and generates new server-side ID")
    @WithMockUser(username = "officer-1", roles = {"OFFICER"})
    void testCreateAdvisory_IgnoresClientSuppliedId() throws Exception {
        when(advisoryRepository.save(any(Advisory.class))).thenAnswer(inv -> inv.getArgument(0));

        String requestJson = """
            {
                "id": "adv_1",
                "title": "Malicious Overwrite Attempt",
                "category": "Seasonal Care",
                "district": "Satara"
            }
            """;

        mockMvc.perform(post("/api/v1/advisories")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestJson))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.id", startsWith("ADV-")))
                .andExpect(jsonPath("$.data.title").value("Malicious Overwrite Attempt"));

        ArgumentCaptor<Advisory> captor = ArgumentCaptor.forClass(Advisory.class);
        verify(advisoryRepository, atLeastOnce()).save(captor.capture());
        Advisory saved = captor.getValue();
        assertNotEquals("adv_1", saved.getId(), "Client-supplied ID 'adv_1' must be ignored");
        assertTrue(saved.getId().startsWith("ADV-"), "Generated ID must start with ADV- prefix");
    }

    @Test
    @DisplayName("Advisory POST without ID generates new server-side ID")
    @WithMockUser(username = "officer-1", roles = {"OFFICER"})
    void testCreateAdvisory_WithoutId_GeneratesServerSideId() throws Exception {
        when(advisoryRepository.save(any(Advisory.class))).thenAnswer(inv -> inv.getArgument(0));

        String requestJson = """
            {
                "title": "Monsoon Deworming Schedule",
                "category": "Seasonal Care",
                "district": "Pune"
            }
            """;

        mockMvc.perform(post("/api/v1/advisories")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestJson))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.id", startsWith("ADV-")))
                .andExpect(jsonPath("$.data.title").value("Monsoon Deworming Schedule"));
    }

    // --- RBAC Authorization Tests ---

    @Test
    @DisplayName("ADMIN can POST /api/v1/advisories (201 Created)")
    @WithMockUser(username = "admin-1", roles = {"ADMIN"})
    void testAdminCanCreateAdvisory() throws Exception {
        when(advisoryRepository.save(any(Advisory.class))).thenAnswer(inv -> inv.getArgument(0));

        mockMvc.perform(post("/api/v1/advisories")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"Admin Alert\"}"))
                .andExpect(status().isCreated());
    }

    @Test
    @DisplayName("FARMER is blocked from POST /api/v1/advisories (403 Forbidden)")
    @WithMockUser(username = "farmer-1", roles = {"FARMER"})
    void testFarmerBlockedFromCreatingAdvisory() throws Exception {
        mockMvc.perform(post("/api/v1/advisories")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"Farmer Advisory Attempt\"}"))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("VET is blocked from POST /api/v1/advisories (403 Forbidden)")
    @WithMockUser(username = "vet-1", roles = {"VET"})
    void testVetBlockedFromCreatingAdvisory() throws Exception {
        mockMvc.perform(post("/api/v1/advisories")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"Vet Advisory Attempt\"}"))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("Anonymous user is blocked from POST /api/v1/advisories (401/403)")
    void testAnonymousBlockedFromCreatingAdvisory() throws Exception {
        mockMvc.perform(post("/api/v1/advisories")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"Anonymous Advisory Attempt\"}"))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("OFFICER can PATCH /api/v1/advisories/{id}/toggle (200 OK)")
    @WithMockUser(username = "officer-1", roles = {"OFFICER"})
    void testOfficerCanToggleAdvisory() throws Exception {
        Advisory existing = new Advisory();
        existing.setId("adv_1");
        existing.setActive(true);
        when(advisoryRepository.findById("adv_1")).thenReturn(Optional.of(existing));
        when(advisoryRepository.save(any(Advisory.class))).thenAnswer(inv -> inv.getArgument(0));

        mockMvc.perform(patch("/api/v1/advisories/adv_1/toggle"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.active").value(false));
    }

    @Test
    @DisplayName("FARMER is blocked from PATCH /api/v1/advisories/{id}/toggle (403 Forbidden)")
    @WithMockUser(username = "farmer-1", roles = {"FARMER"})
    void testFarmerBlockedFromTogglingAdvisory() throws Exception {
        mockMvc.perform(patch("/api/v1/advisories/adv_1/toggle"))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("FARMER can GET /api/v1/advisories (200 OK)")
    @WithMockUser(username = "farmer-1", roles = {"FARMER"})
    void testFarmerCanGetAdvisories() throws Exception {
        Advisory a = new Advisory();
        a.setId("adv_1");
        a.setTitle("General Care");
        when(advisoryRepository.findByActiveTrueOrderByPublishDateDesc()).thenReturn(List.of(a));

        mockMvc.perform(get("/api/v1/advisories"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data[0].id").value("adv_1"));
    }

    @Test
    @DisplayName("VET can GET /api/v1/advisories (200 OK)")
    @WithMockUser(username = "vet-1", roles = {"VET"})
    void testVetCanGetAdvisories() throws Exception {
        when(advisoryRepository.findByActiveTrueOrderByPublishDateDesc()).thenReturn(List.of());

        mockMvc.perform(get("/api/v1/advisories"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }
}

