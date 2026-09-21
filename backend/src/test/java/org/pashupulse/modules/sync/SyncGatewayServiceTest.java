package org.pashupulse.modules.sync;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;
import org.pashupulse.modules.animal.Animal;
import org.pashupulse.modules.animal.AnimalRepository;
import org.pashupulse.modules.cases.SurveillanceCase;
import org.pashupulse.modules.cases.SurveillanceCaseRepository;
import org.pashupulse.modules.report.DiseaseReport;
import org.pashupulse.modules.report.DiseaseReportRepository;
import org.pashupulse.modules.report.DiseaseReportResponseDto;
import org.pashupulse.modules.report.DiseaseReportService;
import org.pashupulse.modules.triage.TriageResultDto;
import org.pashupulse.modules.user.UserRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class SyncGatewayServiceTest {

    @Mock
    private DiseaseReportService diseaseReportService;

    @Mock
    private DiseaseReportRepository reportRepository;

    @Mock
    private SurveillanceCaseRepository caseRepository;

    @Mock
    private AnimalRepository animalRepository;

    @Mock
    private UserRepository userRepository;

    private SyncGatewayService syncGatewayService;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
        syncGatewayService = new SyncGatewayService(
                diseaseReportService,
                reportRepository,
                caseRepository,
                animalRepository,
                userRepository
        );
    }

    @Test
    @DisplayName("Should successfully synchronize new offline report and return SYNCED")
    void testSyncReportSuccess() {
        String clientReportId = "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d";
        SyncDiseaseReportRequest request = new SyncDiseaseReportRequest();
        request.setClientReportId(clientReportId);
        request.setAnimalId("anm_1");
        request.setSymptoms(List.of("fever", "notEating"));
        request.setDescription("Severe fever and reduced appetite");

        // Idempotency: not yet in DB
        when(reportRepository.findByClientReportId(clientReportId)).thenReturn(Optional.empty());

        // Animal exists
        Animal animal = new Animal();
        animal.setId("anm_1");
        animal.setName("Gauri");
        animal.setType("cow");
        when(animalRepository.findById("anm_1")).thenReturn(Optional.of(animal));

        // Triage & Case creation delegation
        DiseaseReportResponseDto reportResponse = new DiseaseReportResponseDto();
        reportResponse.setReportId("rep_123");
        reportResponse.setCaseNumber("CAS-5510");
        reportResponse.setStatus("pending");
        reportResponse.setPriority("urgent");
        reportResponse.setRiskScore(75);
        reportResponse.setRiskLevel("HIGH");
        reportResponse.setAssignedDoctor("Dr. Sunita Deshmukh");

        TriageResultDto triageResult = new TriageResultDto();
        triageResult.setPriority("urgent");
        triageResult.setRiskScore(75);
        reportResponse.setAiSuggestion(triageResult);

        when(diseaseReportService.submitReport(any())).thenReturn(reportResponse);

        SyncReportResponseDto result = syncGatewayService.syncReport(request);

        assertNotNull(result);
        assertEquals("SYNCED", result.getStatus());
        assertEquals(clientReportId, result.getClientReportId());
        assertEquals("CAS-5510", result.getCaseNumber());
        assertEquals("urgent", result.getPriority());
        assertEquals(75, result.getRiskScore());
        verify(diseaseReportService, times(1)).submitReport(any());
    }

    @Test
    @DisplayName("Should detect duplicate clientReportId, return ALREADY_EXISTS, and NOT create duplicate case")
    void testSyncDuplicateIdempotency() {
        String clientReportId = "duplicate-uuid-123";
        SyncDiseaseReportRequest request = new SyncDiseaseReportRequest();
        request.setClientReportId(clientReportId);
        request.setAnimalId("anm_1");
        request.setSymptoms(List.of("fever"));
        request.setDescription("Duplicate sync test");

        // Existing report in DB
        DiseaseReport existing = new DiseaseReport();
        existing.setId("rep_999");
        existing.setCaseNumber("CAS-9999");
        existing.setAnimalId("anm_1");
        existing.setAssignedVetName("Dr. Sunita Deshmukh");
        when(reportRepository.findByClientReportId(clientReportId)).thenReturn(Optional.of(existing));

        SurveillanceCase sc = new SurveillanceCase();
        sc.setCaseNumber("CAS-9999");
        sc.setPriority("critical");
        sc.setRiskScore(90);
        sc.setSuspectedCondition("Foot and Mouth Disease (FMD)");
        when(caseRepository.findByCaseNumber("CAS-9999")).thenReturn(Optional.of(sc));

        SyncReportResponseDto result = syncGatewayService.syncReport(request);

        assertNotNull(result);
        assertEquals("ALREADY_EXISTS", result.getStatus());
        assertEquals(clientReportId, result.getClientReportId());
        assertEquals("CAS-9999", result.getCaseNumber());
        assertEquals("critical", result.getPriority());
        assertEquals(90, result.getRiskScore());

        // CRITICAL IDEMPOTENCY CHECK: DiseaseReportService MUST NOT be called again
        verify(diseaseReportService, never()).submitReport(any());
    }

    @Test
    @DisplayName("Should return REJECTED when animal ID does not exist")
    void testSyncNonExistentAnimal() {
        String clientReportId = "missing-animal-uuid";
        SyncDiseaseReportRequest request = new SyncDiseaseReportRequest();
        request.setClientReportId(clientReportId);
        request.setAnimalId("non_existent_animal");
        request.setSymptoms(List.of("fever"));
        request.setDescription("Unknown animal");

        when(reportRepository.findByClientReportId(clientReportId)).thenReturn(Optional.empty());
        when(animalRepository.findById("non_existent_animal")).thenReturn(Optional.empty());

        SyncReportResponseDto result = syncGatewayService.syncReport(request);

        assertNotNull(result);
        assertEquals("REJECTED", result.getStatus());
        assertTrue(result.getMessage().contains("Animal not found"));
        verify(diseaseReportService, never()).submitReport(any());
    }

    @Test
    @DisplayName("Should return REJECTED when clientReportId is missing")
    void testSyncMissingClientReportId() {
        SyncDiseaseReportRequest request = new SyncDiseaseReportRequest();
        request.setClientReportId("   ");
        request.setAnimalId("anm_1");

        SyncReportResponseDto result = syncGatewayService.syncReport(request);

        assertNotNull(result);
        assertEquals("REJECTED", result.getStatus());
        assertTrue(result.getMessage().contains("clientReportId is required"));
        verify(diseaseReportService, never()).submitReport(any());
    }
}

