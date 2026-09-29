package org.pashupulse.modules.report;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.pashupulse.modules.ai.audit.AiAuditLog;
import org.pashupulse.modules.ai.audit.AiAuditLogRepository;
import org.pashupulse.modules.ai.dto.PossibleConditionDto;
import org.pashupulse.modules.ai.dto.StructuredSymptomAssessment;
import org.pashupulse.modules.ai.gemini.GeminiApiException;
import org.pashupulse.modules.ai.gemini.GeminiAiProvider;
import org.pashupulse.modules.animal.Animal;
import org.pashupulse.modules.animal.AnimalRepository;
import org.pashupulse.modules.animal.PassportTimelineRepository;
import org.pashupulse.modules.cases.SurveillanceCaseRepository;
import org.pashupulse.modules.triage.DeterministicTriageEngine;
import org.pashupulse.modules.user.UserRepository;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class DiseaseReportAiPersistenceTest {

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
    @Mock
    private AiAuditLogRepository auditLogRepository;

    private ObjectMapper objectMapper;
    private DeterministicTriageEngine triageEngine;
    private DiseaseReportService reportService;

    @BeforeEach
    void setUp() {
        objectMapper = new ObjectMapper();
        triageEngine = new DeterministicTriageEngine();
        reportService = new DiseaseReportService(
                reportRepository,
                caseRepository,
                animalRepository,
                timelineRepository,
                triageEngine,
                userRepository,
                geminiAiProvider,
                auditLogRepository,
                objectMapper
        );

        lenient().when(reportRepository.save(any())).thenAnswer(invocation -> {
            DiseaseReport r = invocation.getArgument(0);
            if (r.getId() == null) r.setId("rep_mock_persist_123");
            return r;
        });

        lenient().when(animalRepository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));
    }

    private Animal createSampleCow(String id) {
        Animal a = new Animal();
        a.setId(id);
        a.setName("Kamdhenu");
        a.setType("cow");
        a.setBreed("Gir");
        a.setAge("4 Years");
        a.setGender("female");
        a.setVillage("Shirwal");
        a.setOwnerName("Ramesh Patil");
        a.setOwnerMobile("9876543210");
        return a;
    }

    private SymptomReportRequest createRequest(String animalId, List<String> symptoms, String desc) {
        SymptomReportRequest req = new SymptomReportRequest();
        req.setAnimalId(animalId);
        req.setSymptoms(symptoms);
        req.setDescription(desc);
        return req;
    }

    // =========================================================================
    // PERSISTENCE TESTS (A through H)
    // =========================================================================

    @Test
    @DisplayName("A: Gemini assessment fields are persisted into DiseaseReport entity")
    void testA_GeminiAssessmentFieldsPersisted() {
        when(animalRepository.findById("anm_1")).thenReturn(Optional.of(createSampleCow("anm_1")));
        when(geminiAiProvider.isAvailable()).thenReturn(true);

        StructuredSymptomAssessment gemini = new StructuredSymptomAssessment();
        gemini.setAiProvider("GEMINI");
        gemini.setAiModel("gemini-3.5-flash-lite");
        gemini.setOverallAssessment("Suspected FMD syndromic presentation.");
        gemini.setConfidence("High");
        gemini.setUrgency("critical");
        gemini.setLatencyMs(450L);
        gemini.setPossibleConditions(List.of(new PossibleConditionDto("Suspected Foot and Mouth Disease (FMD)", "High", "Lesions on tongue")));
        gemini.setRecommendedChecks(List.of("Check oral cavity", "Inspect hooves"));
        gemini.setBiosecurityActions(List.of("Strict isolation", "Disinfect shed"));
        gemini.setRawResponseJson("{\"overallAssessment\":\"Suspected FMD\"}");

        when(geminiAiProvider.assessSymptoms(any())).thenReturn(gemini);

        ArgumentCaptor<DiseaseReport> reportCaptor = ArgumentCaptor.forClass(DiseaseReport.class);
        reportService.submitReport(createRequest("anm_1", List.of("fever", "mouth_blisters"), "Oral vesicles and high fever."));

        verify(reportRepository).save(reportCaptor.capture());
        DiseaseReport saved = reportCaptor.getValue();

        assertNotNull(saved);
        assertEquals("Suspected FMD syndromic presentation.", saved.getOverallAssessment());
        assertEquals("High", saved.getConfidence());
        assertEquals("critical", saved.getPriority());
        assertTrue(saved.getRiskScore() >= 88);
        assertNotNull(saved.getPossibleConditionsJson());
        assertTrue(saved.getPossibleConditionsJson().contains("Suspected Foot and Mouth Disease (FMD)"));
        assertNotNull(saved.getRecommendedChecksJson());
        assertTrue(saved.getRecommendedChecksJson().contains("Check oral cavity"));
        assertNotNull(saved.getBiosecurityActionsJson());
        assertTrue(saved.getBiosecurityActionsJson().contains("Strict isolation"));
    }

    @Test
    @DisplayName("B: Final safety-resolved priority is persisted on DiseaseReport")
    void testB_FinalSafetyResolvedPriorityPersisted() {
        when(animalRepository.findById("anm_1")).thenReturn(Optional.of(createSampleCow("anm_1")));
        when(geminiAiProvider.isAvailable()).thenReturn(true);

        StructuredSymptomAssessment gemini = new StructuredSymptomAssessment();
        gemini.setUrgency("urgent"); // Gemini suggests urgent
        gemini.setPossibleConditions(List.of(new PossibleConditionDto("Mild Lameness", "Low", "Slight limp")));

        when(geminiAiProvider.assessSymptoms(any())).thenReturn(gemini);

        ArgumentCaptor<DiseaseReport> reportCaptor = ArgumentCaptor.forClass(DiseaseReport.class);
        // Non-fever lameness starts at routine (rank 1), escalated by Gemini urgent (rank 2) -> urgent
        reportService.submitReport(createRequest("anm_1", List.of("lameness"), "Limp on left leg."));

        verify(reportRepository).save(reportCaptor.capture());
        DiseaseReport saved = reportCaptor.getValue();

        assertEquals("urgent", saved.getPriority(), "Safety resolved priority must be persisted");
        assertTrue(saved.getRiskScore() >= 68);
    }

    @Test
    @DisplayName("C: Deterministic CRITICAL + Gemini ROUTINE persists CRITICAL (downgrade blocked)")
    void testC_DeterministicCritical_GeminiRoutine_PersistsCritical() {
        when(animalRepository.findById("anm_1")).thenReturn(Optional.of(createSampleCow("anm_1")));
        when(geminiAiProvider.isAvailable()).thenReturn(true);

        StructuredSymptomAssessment gemini = new StructuredSymptomAssessment();
        gemini.setUrgency("routine"); // Attempted downgrade
        gemini.setPossibleConditions(List.of(new PossibleConditionDto("Mild Stomatitis", "Low", "Minor irritation")));

        when(geminiAiProvider.assessSymptoms(any())).thenReturn(gemini);

        ArgumentCaptor<DiseaseReport> reportCaptor = ArgumentCaptor.forClass(DiseaseReport.class);
        // Fever + mouth_blisters triggers deterministic FMD -> critical
        reportService.submitReport(createRequest("anm_1", List.of("fever", "mouth_blisters"), "Vesicles on dental pad."));

        verify(reportRepository).save(reportCaptor.capture());
        DiseaseReport saved = reportCaptor.getValue();

        assertEquals("critical", saved.getPriority(), "Gemini routine must NEVER overwrite deterministic critical in DB");
        assertTrue(saved.getRiskScore() >= 88);
    }

    @Test
    @DisplayName("D: Deterministic URGENT + Gemini ROUTINE persists URGENT (downgrade blocked)")
    void testD_DeterministicUrgent_GeminiRoutine_PersistsUrgent() {
        when(animalRepository.findById("anm_1")).thenReturn(Optional.of(createSampleCow("anm_1")));
        when(geminiAiProvider.isAvailable()).thenReturn(true);

        StructuredSymptomAssessment gemini = new StructuredSymptomAssessment();
        gemini.setUrgency("routine"); // Attempted downgrade
        gemini.setPossibleConditions(List.of(new PossibleConditionDto("Allergy", "Low", "Skin rash")));

        when(geminiAiProvider.assessSymptoms(any())).thenReturn(gemini);

        ArgumentCaptor<DiseaseReport> reportCaptor = ArgumentCaptor.forClass(DiseaseReport.class);
        // Fever + skin_nodules triggers deterministic LSD -> urgent
        reportService.submitReport(createRequest("anm_1", List.of("fever", "skin_nodules"), "Circumscribed skin nodules and fever."));

        verify(reportRepository).save(reportCaptor.capture());
        DiseaseReport saved = reportCaptor.getValue();

        assertEquals("urgent", saved.getPriority(), "Gemini routine must NEVER overwrite deterministic urgent in DB");
        assertTrue(saved.getRiskScore() >= 68);
    }

    @Test
    @DisplayName("E: Gemini escalation is persisted correctly")
    void testE_GeminiEscalationPersisted() {
        when(animalRepository.findById("anm_1")).thenReturn(Optional.of(createSampleCow("anm_1")));
        when(geminiAiProvider.isAvailable()).thenReturn(true);

        StructuredSymptomAssessment gemini = new StructuredSymptomAssessment();
        gemini.setUrgency("critical"); // Escalation
        gemini.setPossibleConditions(List.of(new PossibleConditionDto("Acute Septic Arthritis", "High", "Severe swelling")));

        when(geminiAiProvider.assessSymptoms(any())).thenReturn(gemini);

        ArgumentCaptor<DiseaseReport> reportCaptor = ArgumentCaptor.forClass(DiseaseReport.class);
        reportService.submitReport(createRequest("anm_1", List.of("lameness"), "Limping on right hind leg."));

        verify(reportRepository).save(reportCaptor.capture());
        DiseaseReport saved = reportCaptor.getValue();

        assertEquals("critical", saved.getPriority());
        assertTrue(saved.getRiskScore() >= 88);
    }

    @Test
    @DisplayName("F: Gemini failure/fallback is persisted with deterministic source")
    void testF_GeminiFailureFallbackPersisted() {
        when(animalRepository.findById("anm_1")).thenReturn(Optional.of(createSampleCow("anm_1")));
        when(geminiAiProvider.isAvailable()).thenReturn(true);
        when(geminiAiProvider.assessSymptoms(any())).thenThrow(new GeminiApiException("503 Service Unavailable", 503));

        ArgumentCaptor<DiseaseReport> reportCaptor = ArgumentCaptor.forClass(DiseaseReport.class);
        reportService.submitReport(createRequest("anm_1", List.of("fever", "mouth_blisters"), "Vesicles on dental pad."));

        verify(reportRepository).save(reportCaptor.capture());
        DiseaseReport saved = reportCaptor.getValue();

        assertEquals("DETERMINISTIC_FALLBACK", saved.getAssessmentSource());
        assertEquals("DETERMINISTIC_FALLBACK", saved.getAiProvider());
        assertEquals("deterministic-rules-v1.0", saved.getAiModel());
        assertEquals("critical", saved.getPriority());
        assertNull(saved.getAiLatencyMs(), "Failed Gemini call must not record AI latency on report");
    }

    @Test
    @DisplayName("G: AI provider and model metadata are persisted")
    void testG_AiProviderAndModelMetadataPersisted() {
        when(animalRepository.findById("anm_1")).thenReturn(Optional.of(createSampleCow("anm_1")));
        when(geminiAiProvider.isAvailable()).thenReturn(true);

        StructuredSymptomAssessment gemini = new StructuredSymptomAssessment();
        gemini.setAiProvider("GEMINI");
        gemini.setAiModel("gemini-3.5-flash-lite");
        gemini.setUrgency("critical");
        gemini.setPossibleConditions(List.of(new PossibleConditionDto("Suspected Foot and Mouth Disease", "High", "Vesicles")));

        when(geminiAiProvider.assessSymptoms(any())).thenReturn(gemini);

        ArgumentCaptor<DiseaseReport> reportCaptor = ArgumentCaptor.forClass(DiseaseReport.class);
        reportService.submitReport(createRequest("anm_1", List.of("fever", "mouth_blisters"), "Vesicles."));

        verify(reportRepository).save(reportCaptor.capture());
        DiseaseReport saved = reportCaptor.getValue();

        assertEquals("GEMINI", saved.getAiProvider());
        assertEquals("gemini-3.5-flash-lite", saved.getAiModel());
        assertEquals("AI_GEMINI", saved.getAssessmentSource());
    }

    @Test
    @DisplayName("H: AI latency is persisted when Gemini executes, null when offline")
    void testH_AiLatencyPersistence() {
        // Case 1: Gemini succeeds -> latency persisted
        when(animalRepository.findById("anm_1")).thenReturn(Optional.of(createSampleCow("anm_1")));
        when(geminiAiProvider.isAvailable()).thenReturn(true);

        StructuredSymptomAssessment gemini = new StructuredSymptomAssessment();
        gemini.setUrgency("critical");
        gemini.setLatencyMs(482L);
        gemini.setPossibleConditions(List.of(new PossibleConditionDto("FMD", "High", "Reason")));
        when(geminiAiProvider.assessSymptoms(any())).thenReturn(gemini);

        ArgumentCaptor<DiseaseReport> captor1 = ArgumentCaptor.forClass(DiseaseReport.class);
        reportService.submitReport(createRequest("anm_1", List.of("fever", "mouth_blisters"), "Vesicles."));
        verify(reportRepository).save(captor1.capture());
        assertEquals(482L, captor1.getValue().getAiLatencyMs());

        // Case 2: Gemini offline/disabled -> latency is null
        when(geminiAiProvider.isAvailable()).thenReturn(false);
        ArgumentCaptor<DiseaseReport> captor2 = ArgumentCaptor.forClass(DiseaseReport.class);
        reportService.submitReport(createRequest("anm_1", List.of("fever", "mouth_blisters"), "Vesicles."));
        verify(reportRepository, times(2)).save(captor2.capture());
        assertNull(captor2.getValue().getAiLatencyMs(), "Offline report must have null aiLatencyMs");
    }

    // =========================================================================
    // AUDIT LOG TESTS (I through L)
    // =========================================================================

    @Test
    @DisplayName("I: Dedicated AI audit record is created for every report")
    void testI_AiAuditRecordCreated() {
        when(animalRepository.findById("anm_1")).thenReturn(Optional.of(createSampleCow("anm_1")));
        when(geminiAiProvider.isAvailable()).thenReturn(true);

        StructuredSymptomAssessment gemini = new StructuredSymptomAssessment();
        gemini.setAiProvider("GEMINI");
        gemini.setAiModel("gemini-3.5-flash-lite");
        gemini.setUrgency("critical");
        gemini.setLatencyMs(350L);
        gemini.setRawResponseJson("{\"overallAssessment\":\"FMD presentation\"}");
        gemini.setPossibleConditions(List.of(new PossibleConditionDto("FMD", "High", "Vesicles")));
        when(geminiAiProvider.assessSymptoms(any())).thenReturn(gemini);

        reportService.submitReport(createRequest("anm_1", List.of("fever", "mouth_blisters"), "Vesicles on tongue."));

        ArgumentCaptor<AiAuditLog> auditCaptor = ArgumentCaptor.forClass(AiAuditLog.class);
        verify(auditLogRepository).save(auditCaptor.capture());
        AiAuditLog log = auditCaptor.getValue();

        assertNotNull(log);
        assertNotNull(log.getId());
        assertTrue(log.getId().startsWith("audit_"));
        assertEquals("GEMINI", log.getProvider());
        assertEquals("gemini-3.5-flash-lite", log.getModel());
        assertEquals("AI_GEMINI", log.getAssessmentSource());
        assertEquals("SUCCESS", log.getStatus());
        assertEquals(350L, log.getLatencyMs());
        assertNotNull(log.getTimestamp());
        assertNotNull(log.getRawResponseJson());
        assertNull(log.getErrorType());
        assertNull(log.getErrorMessage());
    }

    @Test
    @DisplayName("J: AI audit record identifies reportId and caseId correctly")
    void testJ_AiAuditRecordIdentifiesReportAndCase() {
        when(animalRepository.findById("anm_1")).thenReturn(Optional.of(createSampleCow("anm_1")));
        when(geminiAiProvider.isAvailable()).thenReturn(true);

        StructuredSymptomAssessment gemini = new StructuredSymptomAssessment();
        gemini.setUrgency("critical");
        gemini.setPossibleConditions(List.of(new PossibleConditionDto("FMD", "High", "Vesicles")));
        when(geminiAiProvider.assessSymptoms(any())).thenReturn(gemini);

        DiseaseReportResponseDto response = reportService.submitReport(
                createRequest("anm_1", List.of("fever", "mouth_blisters"), "Vesicles.")
        );

        ArgumentCaptor<AiAuditLog> auditCaptor = ArgumentCaptor.forClass(AiAuditLog.class);
        verify(auditLogRepository).save(auditCaptor.capture());
        AiAuditLog log = auditCaptor.getValue();

        assertEquals(response.getReportId(), log.getReportId());
        assertEquals(response.getCaseNumber(), log.getCaseId());
    }

    @Test
    @DisplayName("K: Failed Gemini attempt creates an appropriate FAILED audit record with sanitized error")
    void testK_FailedGeminiAttemptCreatesFailedAuditRecord() {
        when(animalRepository.findById("anm_1")).thenReturn(Optional.of(createSampleCow("anm_1")));
        when(geminiAiProvider.isAvailable()).thenReturn(true);
        when(geminiAiProvider.assessSymptoms(any())).thenThrow(
                new GeminiApiException("Connection failed to https://api.google.com/v1beta?key=SECRET_API_KEY_12345", 503)
        );

        reportService.submitReport(createRequest("anm_1", List.of("fever", "mouth_blisters"), "Vesicles."));

        ArgumentCaptor<AiAuditLog> auditCaptor = ArgumentCaptor.forClass(AiAuditLog.class);
        verify(auditLogRepository).save(auditCaptor.capture());
        AiAuditLog log = auditCaptor.getValue();

        assertNotNull(log);
        assertEquals("FAILED", log.getStatus());
        assertEquals("DETERMINISTIC_FALLBACK", log.getAssessmentSource());
        assertEquals("GeminiApiException", log.getErrorType());
        assertNotNull(log.getErrorMessage());
        assertFalse(log.getErrorMessage().contains("SECRET_API_KEY_12345"), "API key must be redacted from error message");
        assertTrue(log.getErrorMessage().contains("[REDACTED]"));
        assertNotNull(log.getLatencyMs());
        assertTrue(log.getLatencyMs() >= 0);
    }

    @Test
    @DisplayName("L: Secrets and personal PII are never persisted in audit log")
    void testL_SecretsAndPiiNeverPersisted() {
        Animal cow = createSampleCow("anm_1");
        cow.setOwnerName("Ramesh Patil Sensitive Name");
        cow.setOwnerMobile("9876543210");
        when(animalRepository.findById("anm_1")).thenReturn(Optional.of(cow));
        when(geminiAiProvider.isAvailable()).thenReturn(true);

        StructuredSymptomAssessment gemini = new StructuredSymptomAssessment();
        gemini.setUrgency("critical");
        gemini.setPossibleConditions(List.of(new PossibleConditionDto("FMD", "High", "Reason")));
        // Inadvertent token in raw response
        gemini.setRawResponseJson("{\"assessment\":\"FMD\",\"token\":\"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9\"}");
        when(geminiAiProvider.assessSymptoms(any())).thenReturn(gemini);

        reportService.submitReport(createRequest("anm_1", List.of("fever"), "Cow has fever."));

        ArgumentCaptor<AiAuditLog> auditCaptor = ArgumentCaptor.forClass(AiAuditLog.class);
        verify(auditLogRepository).save(auditCaptor.capture());
        AiAuditLog log = auditCaptor.getValue();

        // Check inputMetadata: clinical observations only, no PII
        assertNotNull(log.getInputMetadata());
        assertFalse(log.getInputMetadata().contains("Ramesh Patil"));
        assertFalse(log.getInputMetadata().contains("9876543210"));
        assertTrue(log.getInputMetadata().contains("cow"));
        assertTrue(log.getInputMetadata().contains("fever"));

        // Check rawResponseJson: token is redacted
        assertNotNull(log.getRawResponseJson());
        assertFalse(log.getRawResponseJson().contains("eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9"));
    }

    // =========================================================================
    // HISTORICAL & GET/POST CONSISTENCY (M & N)
    // =========================================================================

    @Test
    @DisplayName("M: Existing historical reports without AI metadata remain valid and deserialize safely")
    void testM_HistoricalReportsWithoutAiMetadataValid() {
        DiseaseReport historical = new DiseaseReport();
        historical.setId("rep_historical_001");
        historical.setCaseNumber("CAS-0001");
        historical.setAnimalId("anm_old");
        historical.setAnimalName("Old Cow");
        historical.setAnimalType("cow");
        historical.setSymptoms("cough");
        historical.setDescription("Old cough report before AI integration");
        historical.setStatus("pending");
        // All Phase 2 AI fields are NULL on historical reports
        historical.setOverallAssessment(null);
        historical.setConfidence(null);
        historical.setPossibleConditionsJson(null);
        historical.setRecommendedChecksJson(null);
        historical.setBiosecurityActionsJson(null);
        historical.setRiskScore(null);
        historical.setPriority(null);
        historical.setAiLatencyMs(null);

        DiseaseReportResponseDto dto = reportService.mapToResponseDto(historical);

        assertNotNull(dto);
        assertEquals("rep_historical_001", dto.getReportId());
        assertEquals("CAS-0001", dto.getCaseNumber());
        assertEquals(50, dto.getRiskScore()); // Default safe baseline
        assertEquals("routine", dto.getPriority());
        assertNotNull(dto.getAiSuggestion());
        assertTrue(dto.getAiSuggestion().getSuspectedConditions().isEmpty());
        assertNull(dto.getAiLatencyMs());
    }

    @Test
    @DisplayName("N: GET after POST returns the exact same persisted AI assessment")
    void testN_GetAfterPostReturnsIdenticalAiAssessment() {
        when(animalRepository.findById("anm_1")).thenReturn(Optional.of(createSampleCow("anm_1")));
        when(geminiAiProvider.isAvailable()).thenReturn(true);

        StructuredSymptomAssessment gemini = new StructuredSymptomAssessment();
        gemini.setAiProvider("GEMINI");
        gemini.setAiModel("gemini-3.5-flash-lite");
        gemini.setOverallAssessment("Suspected FMD presentation with oral blisters.");
        gemini.setConfidence("High");
        gemini.setUrgency("critical");
        gemini.setLatencyMs(415L);
        gemini.setPossibleConditions(List.of(
                new PossibleConditionDto("Suspected Foot and Mouth Disease (FMD)", "High", "Dental pad lesions"),
                new PossibleConditionDto("Vesicular Stomatitis", "Moderate", "Differential")
        ));
        gemini.setRecommendedChecks(List.of("Oral mucosal check", "Hoof cleft check"));
        gemini.setBiosecurityActions(List.of("Isolate animal immediately", "Footbath with disinfectant"));
        gemini.setRawResponseJson("{\"overallAssessment\":\"Suspected FMD\"}");

        when(geminiAiProvider.assessSymptoms(any())).thenReturn(gemini);

        // POST
        DiseaseReportResponseDto postResponse = reportService.submitReport(
                createRequest("anm_1", List.of("fever", "mouth_blisters"), "Vesicles on dental pad.")
        );

        // Capture saved entity and configure findById to return it
        ArgumentCaptor<DiseaseReport> reportCaptor = ArgumentCaptor.forClass(DiseaseReport.class);
        verify(reportRepository).save(reportCaptor.capture());
        DiseaseReport savedEntity = reportCaptor.getValue();
        savedEntity.setId(postResponse.getReportId());

        when(reportRepository.findById(postResponse.getReportId())).thenReturn(Optional.of(savedEntity));

        // GET
        DiseaseReportResponseDto getResponse = reportService.getReportById(postResponse.getReportId());

        // Assert 100% equivalence between POST and GET
        assertNotNull(getResponse);
        assertEquals(postResponse.getReportId(), getResponse.getReportId());
        assertEquals(postResponse.getCaseNumber(), getResponse.getCaseNumber());
        assertEquals(postResponse.getPriority(), getResponse.getPriority());
        assertEquals(postResponse.getRiskScore(), getResponse.getRiskScore());
        assertEquals(postResponse.getRiskLevel(), getResponse.getRiskLevel());
        assertEquals(postResponse.getOverallAssessment(), getResponse.getOverallAssessment());
        assertEquals(postResponse.getConfidence(), getResponse.getConfidence());
        assertEquals(postResponse.getAiProvider(), getResponse.getAiProvider());
        assertEquals(postResponse.getAiModel(), getResponse.getAiModel());
        assertEquals(postResponse.getAssessmentSource(), getResponse.getAssessmentSource());
        assertEquals(postResponse.getAiLatencyMs(), getResponse.getAiLatencyMs());

        // Compare nested conditions in aiSuggestion
        assertNotNull(getResponse.getAiSuggestion());
        assertEquals(postResponse.getAiSuggestion().getSuspectedConditions().size(),
                getResponse.getAiSuggestion().getSuspectedConditions().size());
        assertEquals(postResponse.getAiSuggestion().getSuspectedConditions().get(0).getCondition(),
                getResponse.getAiSuggestion().getSuspectedConditions().get(0).getCondition());
        assertEquals(postResponse.getAiSuggestion().getRecommendedChecks().size(),
                getResponse.getAiSuggestion().getRecommendedChecks().size());
        assertEquals(postResponse.getAiSuggestion().getSuggestedActions().size(),
                getResponse.getAiSuggestion().getSuggestedActions().size());
    }
}
