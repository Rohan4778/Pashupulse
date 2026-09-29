package org.pashupulse.modules.sync;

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
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(SyncController.class)
@Import({SecurityConfig.class, JwtAuthenticationFilter.class})
@DisplayName("Sync Controller & IDOR Defense Security Tests")
class SyncControllerSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private SyncGatewayService syncGatewayService;

    @MockBean
    private JwtTokenProvider jwtTokenProvider;

    @MockBean
    private UserRepository userRepository;

    private final ObjectMapper objectMapper = new ObjectMapper();

    // ==========================================
    // Sync Disease Reports POST Tests
    // ==========================================

    @Test
    @DisplayName("Unauthenticated request to sync endpoint returns 403 Forbidden")
    void testUnauthenticatedSyncReturns403() throws Exception {
        SyncDiseaseReportRequest request = new SyncDiseaseReportRequest();
        request.setClientReportId("client-123");
        request.setAnimalId("anm_1");
        request.setSymptoms(List.of("fever"));
        request.setDescription("Offline report");

        mockMvc.perform(post("/api/v1/sync/disease-reports")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("Authenticated Farmer can successfully sync disease report (200 OK)")
    @WithMockUser(username = "9876543210", roles = {"FARMER"})
    void testFarmerCanSyncReport() throws Exception {
        SyncDiseaseReportRequest request = new SyncDiseaseReportRequest();
        request.setClientReportId("client-123");
        request.setAnimalId("anm_1");
        request.setSymptoms(List.of("fever", "cough"));
        request.setDescription("Cough and fever observed");

        SyncReportResponseDto response = new SyncReportResponseDto();
        response.setStatus("SYNCED");
        response.setClientReportId("client-123");
        response.setCaseNumber("CAS-1234");
        when(syncGatewayService.syncReport(any())).thenReturn(response);

        mockMvc.perform(post("/api/v1/sync/disease-reports")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk());
    }

    @Test
    @DisplayName("Sync Gateway returns 422 Unprocessable Entity when service status is REJECTED")
    @WithMockUser(username = "9876543210", roles = {"FARMER"})
    void testRejectedSyncReturns422() throws Exception {
        SyncDiseaseReportRequest request = new SyncDiseaseReportRequest();
        request.setClientReportId("client-123");
        request.setAnimalId("anm_other_farmer");
        request.setSymptoms(List.of("fever"));
        request.setDescription("Unauthorized report");

        SyncReportResponseDto rejected = new SyncReportResponseDto();
        rejected.setStatus("REJECTED");
        rejected.setMessage("Ownership validation failed");
        when(syncGatewayService.syncReport(any())).thenReturn(rejected);

        mockMvc.perform(post("/api/v1/sync/disease-reports")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isUnprocessableEntity());
    }

    // ==========================================
    // Step 14.5 / MED-02: Sync Status IDOR Tests
    // ==========================================

    @Test
    @DisplayName("1. FARMER can check sync status for their own clientReportId (200 OK)")
    @WithMockUser(username = "9876543210", roles = {"FARMER"})
    void testFarmerCanCheckOwnSyncStatus() throws Exception {
        SyncReportResponseDto dto = new SyncReportResponseDto();
        dto.setStatus("ALREADY_EXISTS");
        dto.setClientReportId("client-own-123");
        dto.setReportId("rep-101");
        dto.setCaseNumber("CAS-1001");
        dto.setCaseId("CAS-1001");
        dto.setAnimalId("anm_1");
        dto.setPriority("urgent");
        dto.setRiskScore(75);
        dto.setRiskLevel("HIGH");
        dto.setAssignedDoctor("Dr. Sunita Deshmukh");
        dto.setSuspectedCondition("Foot and Mouth Disease (FMD)");
        dto.setMessage("Report is already synchronized.");

        when(syncGatewayService.checkSyncStatus("client-own-123")).thenReturn(Optional.of(dto));

        mockMvc.perform(get("/api/v1/sync/status/client-own-123"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.clientReportId").value("client-own-123"))
                .andExpect(jsonPath("$.data.caseNumber").value("CAS-1001"))
                .andExpect(jsonPath("$.data.animalId").value("anm_1"))
                .andExpect(jsonPath("$.data.priority").value("urgent"))
                .andExpect(jsonPath("$.data.riskScore").value(75))
                .andExpect(jsonPath("$.data.assignedDoctor").value("Dr. Sunita Deshmukh"));
    }

    @Test
    @DisplayName("2. FARMER cannot check another farmer's clientReportId (403 Forbidden)")
    @WithMockUser(username = "9876543210", roles = {"FARMER"})
    void testFarmerCannotCheckAnotherFarmersSyncStatus() throws Exception {
        when(syncGatewayService.checkSyncStatus("client-victim-456"))
                .thenThrow(new AccessDeniedException("You can only access sync status for your own disease reports."));

        mockMvc.perform(get("/api/v1/sync/status/client-victim-456"))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("3. FARMER cannot obtain another farmer's report/case details through sync status")
    @WithMockUser(username = "9876543210", roles = {"FARMER"})
    void testFarmerCannotObtainAnotherFarmersReportDetails() throws Exception {
        when(syncGatewayService.checkSyncStatus("client-victim-456"))
                .thenThrow(new AccessDeniedException("You can only access sync status for your own disease reports."));

        mockMvc.perform(get("/api/v1/sync/status/client-victim-456"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.data").doesNotExist())
                .andExpect(jsonPath("$.caseNumber").doesNotExist())
                .andExpect(jsonPath("$.animalId").doesNotExist())
                .andExpect(jsonPath("$.triageDetails").doesNotExist())
                .andExpect(jsonPath("$.riskScore").doesNotExist())
                .andExpect(jsonPath("$.assignedDoctor").doesNotExist());
    }

    @Test
    @DisplayName("4. Missing/unknown clientReportId preserves existing 404 behavior")
    @WithMockUser(username = "9876543210", roles = {"FARMER"})
    void testUnknownClientReportId_Returns404() throws Exception {
        when(syncGatewayService.checkSyncStatus("unknown-client-id")).thenReturn(Optional.empty());

        mockMvc.perform(get("/api/v1/sync/status/unknown-client-id"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("No synchronized report found for clientReportId: unknown-client-id"));
    }

    @Test
    @DisplayName("5. Operational authorized role (VET) behavior remains unchanged (200 OK)")
    @WithMockUser(username = "vet-1", roles = {"VET"})
    void testOperationalRoleVet_CanCheckSyncStatus() throws Exception {
        SyncReportResponseDto dto = new SyncReportResponseDto();
        dto.setStatus("ALREADY_EXISTS");
        dto.setClientReportId("client-farmer-789");
        dto.setCaseNumber("CAS-7777");
        when(syncGatewayService.checkSyncStatus("client-farmer-789")).thenReturn(Optional.of(dto));

        mockMvc.perform(get("/api/v1/sync/status/client-farmer-789"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.caseNumber").value("CAS-7777"));
    }

    @Test
    @DisplayName("5b. Operational authorized role (OFFICER) behavior remains unchanged (200 OK)")
    @WithMockUser(username = "officer-1", roles = {"OFFICER"})
    void testOperationalRoleOfficer_CanCheckSyncStatus() throws Exception {
        SyncReportResponseDto dto = new SyncReportResponseDto();
        dto.setStatus("ALREADY_EXISTS");
        dto.setClientReportId("client-farmer-789");
        dto.setCaseNumber("CAS-7777");
        when(syncGatewayService.checkSyncStatus("client-farmer-789")).thenReturn(Optional.of(dto));

        mockMvc.perform(get("/api/v1/sync/status/client-farmer-789"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }
}

