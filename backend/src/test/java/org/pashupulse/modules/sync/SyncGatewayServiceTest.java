package org.pashupulse.modules.sync;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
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

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    private void authenticateUser(UUID userId, String role) {
        SimpleGrantedAuthority authority = new SimpleGrantedAuthority("ROLE_" + role);
        UsernamePasswordAuthenticationToken auth =
                new UsernamePasswordAuthenticationToken(userId.toString(), null, List.of(authority));
        SecurityContextHolder.getContext().setAuthentication(auth);
    }

    @Test
    @DisplayName("Farmer checking sync status for own report succeeds and returns DTO")
    void testCheckSyncStatus_FarmerOwnsReport_Succeeds() {
        UUID farmerId = UUID.randomUUID();
        authenticateUser(farmerId, "FARMER");

        DiseaseReport report = new DiseaseReport();
        report.setId("rep-1");
        report.setClientReportId("client-123");
        report.setCaseNumber("CAS-1001");
        report.setFarmerId(farmerId);
        report.setAnimalId("anm_1");

        when(reportRepository.findByClientReportId("client-123")).thenReturn(Optional.of(report));

        SurveillanceCase sc = new SurveillanceCase();
        sc.setCaseNumber("CAS-1001");
        sc.setPriority("urgent");
        sc.setRiskScore(75);
        when(caseRepository.findByCaseNumber("CAS-1001")).thenReturn(Optional.of(sc));

        Optional<SyncReportResponseDto> result = syncGatewayService.checkSyncStatus("client-123");

        assertTrue(result.isPresent());
        assertEquals("client-123", result.get().getClientReportId());
        assertEquals("CAS-1001", result.get().getCaseNumber());
        assertEquals("urgent", result.get().getPriority());
    }

    @Test
    @DisplayName("Farmer checking sync status for another farmer's report throws AccessDeniedException")
    void testCheckSyncStatus_FarmerDoesNotOwnReport_ThrowsAccessDenied() {
        UUID farmerA = UUID.randomUUID();
        UUID farmerB = UUID.randomUUID();
        authenticateUser(farmerA, "FARMER");

        DiseaseReport report = new DiseaseReport();
        report.setId("rep-2");
        report.setClientReportId("client-victim-456");
        report.setCaseNumber("CAS-2002");
        report.setFarmerId(farmerB);

        when(reportRepository.findByClientReportId("client-victim-456")).thenReturn(Optional.of(report));

        AccessDeniedException ex = assertThrows(AccessDeniedException.class, () ->
                syncGatewayService.checkSyncStatus("client-victim-456"));
        assertTrue(ex.getMessage().contains("You can only access sync status for your own disease reports"));
        verify(caseRepository, never()).findByCaseNumber(any());
    }

    @Test
    @DisplayName("Farmer checking sync status for report with null farmerId throws AccessDeniedException")
    void testCheckSyncStatus_ReportHasNullFarmerId_ThrowsAccessDenied() {
        UUID farmerA = UUID.randomUUID();
        authenticateUser(farmerA, "FARMER");

        DiseaseReport report = new DiseaseReport();
        report.setId("rep-3");
        report.setClientReportId("client-orphaned-789");
        report.setFarmerId(null);

        when(reportRepository.findByClientReportId("client-orphaned-789")).thenReturn(Optional.of(report));

        assertThrows(AccessDeniedException.class, () ->
                syncGatewayService.checkSyncStatus("client-orphaned-789"));
    }

    @Test
    @DisplayName("Operational role (VET) can check sync status for any report")
    void testCheckSyncStatus_OperationalRoleVet_CanCheckAnyReport() {
        UUID farmerB = UUID.randomUUID();
        authenticateUser(UUID.randomUUID(), "VET");

        DiseaseReport report = new DiseaseReport();
        report.setId("rep-4");
        report.setClientReportId("client-vet-query");
        report.setCaseNumber("CAS-4004");
        report.setFarmerId(farmerB);

        when(reportRepository.findByClientReportId("client-vet-query")).thenReturn(Optional.of(report));

        SurveillanceCase sc = new SurveillanceCase();
        sc.setCaseNumber("CAS-4004");
        sc.setPriority("routine");
        sc.setRiskScore(40);
        when(caseRepository.findByCaseNumber("CAS-4004")).thenReturn(Optional.of(sc));

        Optional<SyncReportResponseDto> result = syncGatewayService.checkSyncStatus("client-vet-query");

        assertTrue(result.isPresent());
        assertEquals("CAS-4004", result.get().getCaseNumber());
    }

    @Test
    @DisplayName("Unknown clientReportId returns empty Optional without exception")
    void testCheckSyncStatus_UnknownReport_ReturnsEmpty() {
        UUID farmer = UUID.randomUUID();
        authenticateUser(farmer, "FARMER");

        when(reportRepository.findByClientReportId("unknown-id")).thenReturn(Optional.empty());

        Optional<SyncReportResponseDto> result = syncGatewayService.checkSyncStatus("unknown-id");

        assertTrue(result.isEmpty());
    }
}

