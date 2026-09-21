package org.pashupulse.modules.sync;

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

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(SyncController.class)
@Import({SecurityConfig.class, JwtAuthenticationFilter.class})
class SyncControllerSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private SyncGatewayService syncGatewayService;

    @MockBean
    private JwtTokenProvider jwtTokenProvider;

    private final ObjectMapper objectMapper = new ObjectMapper();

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
}

