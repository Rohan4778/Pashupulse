package org.pashupulse.modules.report;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.pashupulse.modules.ai.gemini.GeminiAiProvider;
import org.pashupulse.modules.animal.AnimalRepository;
import org.pashupulse.modules.animal.PassportTimelineRepository;
import org.pashupulse.modules.cases.SurveillanceCaseRepository;
import org.pashupulse.modules.triage.DeterministicTriageEngine;
import org.pashupulse.modules.user.UserRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;

import java.time.LocalDate;
import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("Disease Report IDOR & Ownership Security Tests")
class DiseaseReportIdorSecurityTest {

    @Mock
    private DiseaseReportRepository reportRepository;
    @Mock
    private SurveillanceCaseRepository caseRepository;
    @Mock
    private AnimalRepository animalRepository;
    @Mock
    private PassportTimelineRepository timelineRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private GeminiAiProvider geminiAiProvider;

    private DeterministicTriageEngine triageEngine;
    private DiseaseReportService reportService;

    @BeforeEach
    void setUp() {
        triageEngine = new DeterministicTriageEngine();
        reportService = new DiseaseReportService(
                reportRepository,
                caseRepository,
                animalRepository,
                timelineRepository,
                triageEngine,
                userRepository,
                geminiAiProvider
        );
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

    private DiseaseReport createReport(String id, UUID farmerId) {
        DiseaseReport report = new DiseaseReport();
        report.setId(id);
        report.setCaseNumber("CAS-" + id);
        report.setFarmerId(farmerId);
        report.setAnimalId("anm_1");
        report.setAnimalName("Gauri");
        report.setAnimalType("cow");
        report.setSymptoms("fever");
        report.setDescription("High fever");
        report.setReportDate(LocalDate.now());
        report.setStatus("pending");
        report.setRiskScore(60);
        report.setPriority("urgent");
        return report;
    }

    // A. Farmer with own reports: returns only their reports and does NOT call global findAll
    @Test
    @DisplayName("A. Authenticated farmer with own reports retrieves only their reports")
    void testFarmerWithOwnReports() {
        UUID farmerId = UUID.randomUUID();
        authenticateUser(farmerId, "FARMER");

        DiseaseReport report1 = createReport("rep-1", farmerId);
        DiseaseReport report2 = createReport("rep-2", farmerId);
        when(reportRepository.findByFarmerId(farmerId)).thenReturn(List.of(report1, report2));

        List<DiseaseReport> results = reportService.getAllReports();

        assertNotNull(results);
        assertEquals(2, results.size());
        assertEquals("rep-1", results.get(0).getId());
        assertEquals("rep-2", results.get(1).getId());
        verify(reportRepository).findByFarmerId(farmerId);
        verify(reportRepository, never()).findAllByOrderByReportDateDesc();
    }

    // B. Farmer with ZERO reports: returns empty list and MUST NOT call global findAll
    @Test
    @DisplayName("B. Authenticated farmer with zero reports returns empty list and does NOT call global findAll")
    void testFarmerWithZeroReports() {
        UUID farmerId = UUID.randomUUID();
        authenticateUser(farmerId, "FARMER");

        when(reportRepository.findByFarmerId(farmerId)).thenReturn(Collections.emptyList());

        List<DiseaseReport> results = reportService.getAllReports();

        assertNotNull(results);
        assertTrue(results.isEmpty());
        verify(reportRepository).findByFarmerId(farmerId);
        verify(reportRepository, never()).findAllByOrderByReportDateDesc();
    }

    // B2. Farmer role with unresolvable UUID: fails safely with empty list
    @Test
    @DisplayName("B2. Farmer role with unresolvable UUID fails safely with empty list and does NOT call global findAll")
    void testFarmerWithMissingUuidFailsSafely() {
        SimpleGrantedAuthority authority = new SimpleGrantedAuthority("ROLE_FARMER");
        UsernamePasswordAuthenticationToken auth =
                new UsernamePasswordAuthenticationToken("invalid-uuid-string", null, List.of(authority));
        SecurityContextHolder.getContext().setAuthentication(auth);

        List<DiseaseReport> results = reportService.getAllReports();

        assertNotNull(results);
        assertTrue(results.isEmpty());
        verify(reportRepository, never()).findByFarmerId(any());
        verify(reportRepository, never()).findAllByOrderByReportDateDesc();
    }

    // C. Farmer cannot access another farmer's report by ID
    @Test
    @DisplayName("C. Farmer cannot access another farmer's disease report by ID (AccessDeniedException)")
    void testFarmerCannotAccessOtherFarmerReportById() {
        UUID authenticatedFarmerId = UUID.randomUUID();
        UUID otherFarmerId = UUID.randomUUID();
        authenticateUser(authenticatedFarmerId, "FARMER");

        DiseaseReport otherReport = createReport("rep-other", otherFarmerId);
        when(reportRepository.findById("rep-other")).thenReturn(Optional.of(otherReport));

        AccessDeniedException ex = assertThrows(AccessDeniedException.class,
                () -> reportService.getReportById("rep-other"));
        assertEquals("You can only access your own disease reports.", ex.getMessage());
        verify(reportRepository).findById("rep-other");
    }

    // D. Farmer cannot access a report whose farmerId is null
    @Test
    @DisplayName("D. Farmer cannot access a report with null farmerId (AccessDeniedException)")
    void testFarmerCannotAccessReportWithNullFarmerId() {
        UUID authenticatedFarmerId = UUID.randomUUID();
        authenticateUser(authenticatedFarmerId, "FARMER");

        DiseaseReport unassignedReport = createReport("rep-null", null);
        when(reportRepository.findById("rep-null")).thenReturn(Optional.of(unassignedReport));

        AccessDeniedException ex = assertThrows(AccessDeniedException.class,
                () -> reportService.getReportById("rep-null"));
        assertEquals("You can only access your own disease reports.", ex.getMessage());
        verify(reportRepository).findById("rep-null");
    }

    // D2. Farmer can successfully access their own report by ID
    @Test
    @DisplayName("D2. Farmer can successfully access their own report by ID")
    void testFarmerCanAccessOwnReportById() {
        UUID authenticatedFarmerId = UUID.randomUUID();
        authenticateUser(authenticatedFarmerId, "FARMER");

        DiseaseReport ownReport = createReport("rep-own", authenticatedFarmerId);
        when(reportRepository.findById("rep-own")).thenReturn(Optional.of(ownReport));

        DiseaseReportResponseDto response = reportService.getReportById("rep-own");
        assertNotNull(response);
        assertEquals("rep-own", response.getReportId());
        verify(reportRepository).findById("rep-own");
    }

    // E1. Officer / Vet can view all reports via global findAll query
    @Test
    @DisplayName("E1. Officer can view all reports and calls global findAll query")
    void testOfficerRetrievesGlobalReports() {
        UUID officerId = UUID.randomUUID();
        authenticateUser(officerId, "OFFICER");

        DiseaseReport r1 = createReport("rep-1", UUID.randomUUID());
        DiseaseReport r2 = createReport("rep-2", null);
        when(reportRepository.findAllByOrderByReportDateDesc()).thenReturn(List.of(r1, r2));

        List<DiseaseReport> results = reportService.getAllReports();

        assertNotNull(results);
        assertEquals(2, results.size());
        verify(reportRepository).findAllByOrderByReportDateDesc();
        verify(reportRepository, never()).findByFarmerId(any());
    }

    // E2. Vet can access any report by ID regardless of farmerId
    @Test
    @DisplayName("E2. Vet can access any report by ID regardless of farmerId ownership")
    void testVetCanAccessAnyReportById() {
        UUID vetId = UUID.randomUUID();
        authenticateUser(vetId, "VET");

        DiseaseReport otherReport = createReport("rep-other", UUID.randomUUID());
        when(reportRepository.findById("rep-other")).thenReturn(Optional.of(otherReport));

        DiseaseReportResponseDto response = reportService.getReportById("rep-other");
        assertNotNull(response);
        assertEquals("rep-other", response.getReportId());

        DiseaseReport nullReport = createReport("rep-null", null);
        when(reportRepository.findById("rep-null")).thenReturn(Optional.of(nullReport));

        DiseaseReportResponseDto responseNull = reportService.getReportById("rep-null");
        assertNotNull(responseNull);
        assertEquals("rep-null", responseNull.getReportId());
    }
}

