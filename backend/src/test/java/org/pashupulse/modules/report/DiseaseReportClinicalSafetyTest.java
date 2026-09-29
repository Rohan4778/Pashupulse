package org.pashupulse.modules.report;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.pashupulse.modules.ai.dto.PossibleConditionDto;
import org.pashupulse.modules.ai.dto.StructuredSymptomAssessment;
import org.pashupulse.modules.ai.gemini.GeminiAiProvider;
import org.pashupulse.modules.animal.Animal;
import org.pashupulse.modules.animal.AnimalRepository;
import org.pashupulse.modules.animal.PassportTimelineRepository;
import org.pashupulse.modules.cases.SurveillanceCase;
import org.pashupulse.modules.cases.SurveillanceCaseRepository;
import org.pashupulse.modules.triage.DeterministicTriageEngine;
import org.pashupulse.modules.triage.SuspectedConditionDto;
import org.pashupulse.modules.user.UserRepository;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class DiseaseReportClinicalSafetyTest {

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

        when(reportRepository.save(any())).thenAnswer(invocation -> {
            DiseaseReport r = invocation.getArgument(0);
            if (r.getId() == null) r.setId("rep_mock_safety");
            return r;
        });

        when(animalRepository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));
    }

    private Animal createSampleAnimal(String id, String type, String breed) {
        Animal a = new Animal();
        a.setId(id);
        a.setName("Animal-" + id);
        a.setType(type);
        a.setBreed(breed);
        a.setAge("3 Years");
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
    // 1. URGENCY SAFETY TESTS (Deterministic floor; escalation allowed; downgrade prohibited)
    // =========================================================================

    @Test
    @DisplayName("Safety A: Deterministic critical + Gemini routine -> Critical (downgrade prohibited)")
    void testUrgency_DeterministicCritical_GeminiRoutine_RemainsCritical() {
        // Cow with fever + mouth_blisters triggers deterministic FMD -> critical (score 92, CRITICAL)
        when(animalRepository.findById("anm_fmd")).thenReturn(Optional.of(createSampleAnimal("anm_fmd", "cow", "Gir")));
        when(geminiAiProvider.isAvailable()).thenReturn(true);

        StructuredSymptomAssessment gemini = new StructuredSymptomAssessment();
        gemini.setAiProvider("GEMINI");
        gemini.setAiModel("gemini-3.5-flash-lite");
        gemini.setUrgency("routine"); // Attempted downgrade
        gemini.setPossibleConditions(List.of(new PossibleConditionDto("Mild Stomatitis", "Low", "Minor mucosal signs.")));

        when(geminiAiProvider.assessSymptoms(any())).thenReturn(gemini);

        ArgumentCaptor<SurveillanceCase> caseCaptor = ArgumentCaptor.forClass(SurveillanceCase.class);
        DiseaseReportResponseDto response = reportService.submitReport(
                createRequest("anm_fmd", List.of("fever", "mouth_blisters"), "High fever and vesicles on tongue.")
        );

        verify(caseRepository).save(caseCaptor.capture());
        SurveillanceCase savedCase = caseCaptor.getValue();

        assertEquals("critical", response.getPriority(), "Gemini routine must NEVER downgrade deterministic critical");
        assertEquals("CRITICAL", response.getRiskLevel());
        assertTrue(response.getRiskScore() >= 88);
        assertEquals("critical", savedCase.getPriority());
        assertEquals("CRITICAL", response.getAiSuggestion().getRiskLevel());
    }

    @Test
    @DisplayName("Safety B: Deterministic critical + Gemini urgent -> Critical (downgrade prohibited)")
    void testUrgency_DeterministicCritical_GeminiUrgent_RemainsCritical() {
        when(animalRepository.findById("anm_fmd")).thenReturn(Optional.of(createSampleAnimal("anm_fmd", "cow", "Gir")));
        when(geminiAiProvider.isAvailable()).thenReturn(true);

        StructuredSymptomAssessment gemini = new StructuredSymptomAssessment();
        gemini.setUrgency("urgent"); // Attempted partial downgrade
        gemini.setPossibleConditions(List.of(new PossibleConditionDto("Vesicular Disease", "Moderate", "Vesicular signs.")));

        when(geminiAiProvider.assessSymptoms(any())).thenReturn(gemini);

        DiseaseReportResponseDto response = reportService.submitReport(
                createRequest("anm_fmd", List.of("fever", "mouth_blisters"), "High fever and salivation.")
        );

        assertEquals("critical", response.getPriority(), "Gemini urgent must not downgrade deterministic critical");
        assertEquals("CRITICAL", response.getRiskLevel());
        assertTrue(response.getRiskScore() >= 88);
    }

    @Test
    @DisplayName("Safety C: Deterministic urgent + Gemini routine -> Urgent (downgrade prohibited)")
    void testUrgency_DeterministicUrgent_GeminiRoutine_RemainsUrgent() {
        // Cow with skin nodules + fever triggers deterministic LSD -> urgent (score 88, HIGH)
        when(animalRepository.findById("anm_lsd")).thenReturn(Optional.of(createSampleAnimal("anm_lsd", "cow", "Gir")));
        when(geminiAiProvider.isAvailable()).thenReturn(true);

        StructuredSymptomAssessment gemini = new StructuredSymptomAssessment();
        gemini.setUrgency("routine"); // Attempted downgrade
        gemini.setPossibleConditions(List.of(new PossibleConditionDto("Allergic Dermatitis", "Low", "Mild nodules.")));

        when(geminiAiProvider.assessSymptoms(any())).thenReturn(gemini);

        DiseaseReportResponseDto response = reportService.submitReport(
                createRequest("anm_lsd", List.of("fever", "skin_nodules"), "Circumscribed skin nodules and fever.")
        );

        assertEquals("urgent", response.getPriority(), "Gemini routine must not downgrade deterministic urgent");
        assertEquals("HIGH", response.getRiskLevel());
        assertTrue(response.getRiskScore() >= 68);
    }

    @Test
    @DisplayName("Safety D: Deterministic routine + Gemini critical -> Critical (escalation allowed)")
    void testUrgency_DeterministicRoutine_GeminiCritical_EscalatesToCritical() {
        // Animal with isolated lameness triggers deterministic Foot Rot -> routine (score 55, MEDIUM)
        when(animalRepository.findById("anm_lame")).thenReturn(Optional.of(createSampleAnimal("anm_lame", "cow", "Gir")));
        when(geminiAiProvider.isAvailable()).thenReturn(true);

        StructuredSymptomAssessment gemini = new StructuredSymptomAssessment();
        gemini.setUrgency("critical"); // Escalation
        gemini.setPossibleConditions(List.of(new PossibleConditionDto("Severe Septic Pododermatitis", "High", "Deep necrosis.")));

        when(geminiAiProvider.assessSymptoms(any())).thenReturn(gemini);

        DiseaseReportResponseDto response = reportService.submitReport(
                createRequest("anm_lame", List.of("lameness"), "Severe limp on left hind leg.")
        );

        assertEquals("critical", response.getPriority(), "Gemini critical may escalate deterministic routine");
        assertEquals("CRITICAL", response.getRiskLevel());
        assertTrue(response.getRiskScore() >= 88);
    }

    @Test
    @DisplayName("Safety E: Deterministic routine + Gemini urgent -> Urgent (escalation allowed)")
    void testUrgency_DeterministicRoutine_GeminiUrgent_EscalatesToUrgent() {
        when(animalRepository.findById("anm_lame")).thenReturn(Optional.of(createSampleAnimal("anm_lame", "cow", "Gir")));
        when(geminiAiProvider.isAvailable()).thenReturn(true);

        StructuredSymptomAssessment gemini = new StructuredSymptomAssessment();
        gemini.setUrgency("urgent"); // Escalation
        gemini.setPossibleConditions(List.of(new PossibleConditionDto("Interdigital Phlegmon", "Moderate", "Spreading infection.")));

        when(geminiAiProvider.assessSymptoms(any())).thenReturn(gemini);

        DiseaseReportResponseDto response = reportService.submitReport(
                createRequest("anm_lame", List.of("lameness"), "Severe limp on left hind leg.")
        );

        assertEquals("urgent", response.getPriority(), "Gemini urgent may escalate deterministic routine");
        assertEquals("HIGH", response.getRiskLevel());
        assertTrue(response.getRiskScore() >= 68);
    }

    @Test
    @DisplayName("Safety F: Gemini null/unrecognized urgency -> Retains deterministic priority")
    void testUrgency_GeminiNullOrUnrecognizedUrgency_RetainsDeterministic() {
        // Cow with skin nodules + fever triggers deterministic LSD -> urgent (score 88, HIGH)
        when(animalRepository.findById("anm_lsd")).thenReturn(Optional.of(createSampleAnimal("anm_lsd", "cow", "Gir")));
        when(geminiAiProvider.isAvailable()).thenReturn(true);

        StructuredSymptomAssessment gemini = new StructuredSymptomAssessment();
        gemini.setUrgency(null); // Unspecified urgency
        gemini.setPossibleConditions(List.of(new PossibleConditionDto("Bovine Papular Stomatitis", "Moderate", "Nodule check.")));

        when(geminiAiProvider.assessSymptoms(any())).thenReturn(gemini);

        DiseaseReportResponseDto response = reportService.submitReport(
                createRequest("anm_lsd", List.of("fever", "skin_nodules"), "Nodules on neck.")
        );

        assertEquals("urgent", response.getPriority(), "Null urgency from Gemini must retain deterministic priority");
        assertEquals("HIGH", response.getRiskLevel());
    }

    // =========================================================================
    // 2. DIFFERENTIAL CONDITIONS & ZOONOTIC WARNING TESTS
    // =========================================================================

    @Test
    @DisplayName("Safety G: Top deterministic condition is preserved and assigned to SurveillanceCase")
    void testConditions_DeterministicConditionPreservedAsPrimaryInSurveillanceCase() {
        when(animalRepository.findById("anm_fmd")).thenReturn(Optional.of(createSampleAnimal("anm_fmd", "cow", "Gir")));
        when(geminiAiProvider.isAvailable()).thenReturn(true);

        StructuredSymptomAssessment gemini = new StructuredSymptomAssessment();
        gemini.setUrgency("critical");
        gemini.setPossibleConditions(List.of(
                new PossibleConditionDto("Vesicular Stomatitis", "Moderate", "Differential differential."),
                new PossibleConditionDto("Bovine Viral Diarrhea (Mucosal Disease)", "Low", "Oral ulcer differential.")
        ));

        when(geminiAiProvider.assessSymptoms(any())).thenReturn(gemini);

        ArgumentCaptor<SurveillanceCase> caseCaptor = ArgumentCaptor.forClass(SurveillanceCase.class);
        DiseaseReportResponseDto response = reportService.submitReport(
                createRequest("anm_fmd", List.of("fever", "mouth_blisters"), "Vesicles on tongue.")
        );

        verify(caseRepository).save(caseCaptor.capture());
        SurveillanceCase savedCase = caseCaptor.getValue();

        // Primary case condition MUST be the top deterministic condition
        assertEquals("Suspected Foot and Mouth Disease (FMD)", savedCase.getSuspectedCondition());
        // Response's condition list preserves deterministic condition at index 0
        assertNotNull(response.getAiSuggestion());
        List<SuspectedConditionDto> conditions = response.getAiSuggestion().getSuspectedConditions();
        assertFalse(conditions.isEmpty());
        assertEquals("Suspected Foot and Mouth Disease (FMD)", conditions.get(0).getCondition());
    }

    @Test
    @DisplayName("Safety H: Deduplication works case-insensitively and unique Gemini differentials are appended")
    void testConditions_DeduplicationAndDifferentialAppend() {
        when(animalRepository.findById("anm_fmd")).thenReturn(Optional.of(createSampleAnimal("anm_fmd", "cow", "Gir")));
        when(geminiAiProvider.isAvailable()).thenReturn(true);

        StructuredSymptomAssessment gemini = new StructuredSymptomAssessment();
        gemini.setUrgency("critical");
        gemini.setPossibleConditions(List.of(
                // Duplicate 1: Normalized matches "Suspected Foot and Mouth Disease (FMD)"
                new PossibleConditionDto("Foot and Mouth Disease", "High", "Lesions on dental pad."),
                // Duplicate 2: Case variation
                new PossibleConditionDto("SUSPECTED FOOT AND MOUTH DISEASE (FMD)", "High", "Lesions."),
                // Unique condition 1: Should be appended
                new PossibleConditionDto("Vesicular Stomatitis", "Moderate", "Differential diagnosis."),
                // Unique condition 2: Should be appended
                new PossibleConditionDto("Chemical Stomatitis", "Low", "Irritant ingestion differential.")
        ));

        when(geminiAiProvider.assessSymptoms(any())).thenReturn(gemini);

        DiseaseReportResponseDto response = reportService.submitReport(
                createRequest("anm_fmd", List.of("fever", "mouth_blisters"), "Vesicles on tongue.")
        );

        List<SuspectedConditionDto> conditions = response.getAiSuggestion().getSuspectedConditions();
        // Should contain:
        // 0: "Suspected Foot and Mouth Disease (FMD)" (deterministic)
        // 1: "Vesicular Stomatitis" (Gemini unique)
        // 2: "Chemical Stomatitis" (Gemini unique)
        assertEquals(3, conditions.size(), "Duplicates must be filtered out, leaving deterministic + 2 unique differentials");
        assertEquals("Suspected Foot and Mouth Disease (FMD)", conditions.get(0).getCondition());
        assertEquals("Vesicular Stomatitis", conditions.get(1).getCondition());
        assertEquals("Chemical Stomatitis", conditions.get(2).getCondition());
    }

    @Test
    @DisplayName("Safety I: Zoonotic warning from deterministic triage is strictly retained when Gemini responds")
    void testConditions_ZoonoticWarningRetained() {
        // Goat with skin + mouth lesions triggers deterministic Orf -> includes zoonotic warning
        when(animalRepository.findById("anm_goat")).thenReturn(Optional.of(createSampleAnimal("anm_goat", "goat", "Osmanabadi")));
        when(geminiAiProvider.isAvailable()).thenReturn(true);

        StructuredSymptomAssessment gemini = new StructuredSymptomAssessment();
        gemini.setUrgency("urgent");
        gemini.setPossibleConditions(List.of(
                new PossibleConditionDto("Contagious Pustular Dermatitis", "High", "Scabby mouth lesions.")
        ));

        when(geminiAiProvider.assessSymptoms(any())).thenReturn(gemini);

        DiseaseReportResponseDto response = reportService.submitReport(
                createRequest("anm_goat", List.of("skin_nodules", "mouth_blisters"), "Crusty scabs around lips.")
        );

        assertNotNull(response.getAiSuggestion());
        assertNotNull(response.getAiSuggestion().getZoonoticWarning(), "Zoonotic warning must NOT be wiped out by Gemini");
        assertTrue(response.getAiSuggestion().getZoonoticWarning().contains("CAUTION: Orf (Parapoxvirus) is zoonotic to humans"));
    }

    // =========================================================================
    // 3. PRIMARY CONDITION RESOLUTION & DEFENSIVE SAFETY
    // =========================================================================

    @Test
    @DisplayName("Safety J: If deterministic conditions are empty, use first valid Gemini condition without throwing")
    void testPrimaryConditionSafety_DeterministicEmpty_UsesGeminiCondition() {
        // Create custom mock engine that produces no suspected conditions
        DeterministicTriageEngine mockEngine = mock(DeterministicTriageEngine.class);
        org.pashupulse.modules.triage.TriageResultDto emptyTriage = new org.pashupulse.modules.triage.TriageResultDto();
        emptyTriage.setPriority("routine");
        emptyTriage.setRiskScore(40);
        emptyTriage.setRiskLevel("LOW");
        emptyTriage.setSuspectedConditions(new ArrayList<>());
        when(mockEngine.evaluate(any(), any(), any())).thenReturn(emptyTriage);

        DiseaseReportService customService = new DiseaseReportService(
                reportRepository,
                caseRepository,
                animalRepository,
                timelineRepository,
                mockEngine,
                userRepository,
                geminiAiProvider
        );

        when(animalRepository.findById("anm_1")).thenReturn(Optional.of(createSampleAnimal("anm_1", "cow", "Gir")));
        when(geminiAiProvider.isAvailable()).thenReturn(true);

        StructuredSymptomAssessment gemini = new StructuredSymptomAssessment();
        gemini.setUrgency("urgent");
        gemini.setPossibleConditions(List.of(
                new PossibleConditionDto("Gemini Differential 1", "Moderate", "Reason 1")
        ));
        when(geminiAiProvider.assessSymptoms(any())).thenReturn(gemini);

        ArgumentCaptor<SurveillanceCase> caseCaptor = ArgumentCaptor.forClass(SurveillanceCase.class);
        assertDoesNotThrow(() -> customService.submitReport(createRequest("anm_1", List.of("cough"), "Mild cough.")));

        verify(caseRepository).save(caseCaptor.capture());
        assertEquals("Gemini Differential 1", caseCaptor.getValue().getSuspectedCondition());
    }

    @Test
    @DisplayName("Safety K: If both condition lists are empty, leaves condition null safely without throwing")
    void testPrimaryConditionSafety_BothEmpty_LeavesNullSafely() {
        DeterministicTriageEngine mockEngine = mock(DeterministicTriageEngine.class);
        org.pashupulse.modules.triage.TriageResultDto emptyTriage = new org.pashupulse.modules.triage.TriageResultDto();
        emptyTriage.setPriority("routine");
        emptyTriage.setRiskScore(40);
        emptyTriage.setRiskLevel("LOW");
        emptyTriage.setSuspectedConditions(new ArrayList<>());
        when(mockEngine.evaluate(any(), any(), any())).thenReturn(emptyTriage);

        DiseaseReportService customService = new DiseaseReportService(
                reportRepository,
                caseRepository,
                animalRepository,
                timelineRepository,
                mockEngine,
                userRepository,
                geminiAiProvider
        );

        when(animalRepository.findById("anm_1")).thenReturn(Optional.of(createSampleAnimal("anm_1", "cow", "Gir")));
        when(geminiAiProvider.isAvailable()).thenReturn(false);

        ArgumentCaptor<SurveillanceCase> caseCaptor = ArgumentCaptor.forClass(SurveillanceCase.class);
        assertDoesNotThrow(() -> customService.submitReport(createRequest("anm_1", List.of("cough"), "Mild cough.")));

        verify(caseRepository).save(caseCaptor.capture());
        assertNull(caseCaptor.getValue().getSuspectedCondition(), "Primary condition should be null when both condition lists are empty");
    }
}
