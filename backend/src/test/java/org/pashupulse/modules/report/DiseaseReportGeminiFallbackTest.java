package org.pashupulse.modules.report;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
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
class DiseaseReportGeminiFallbackTest {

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
            if (r.getId() == null) r.setId("rep_mock_123");
            return r;
        });

        when(animalRepository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));
    }

    private Animal createSampleCow() {
        Animal a = new Animal();
        a.setId("anm_1");
        a.setName("Gauri");
        a.setType("cow");
        a.setBreed("Gir");
        a.setAge("4 Years");
        a.setGender("female");
        a.setVillage("Shirwal");
        a.setOwnerName("Ramesh Patil");
        a.setOwnerMobile("9876543210");
        return a;
    }

    private SymptomReportRequest createSampleRequest() {
        SymptomReportRequest req = new SymptomReportRequest();
        req.setAnimalId("anm_1");
        req.setSymptoms(List.of("fever", "mouth_blisters"));
        req.setDescription("High fever and oral vesicles on dental pad.");
        return req;
    }

    @Test
    @DisplayName("1. Gemini Success: DiseaseReport uses AI_GEMINI metadata and structured assessment")
    void testSubmitReport_GeminiSuccess() {
        when(animalRepository.findById("anm_1")).thenReturn(Optional.of(createSampleCow()));
        when(geminiAiProvider.isAvailable()).thenReturn(true);

        StructuredSymptomAssessment mockAssessment = new StructuredSymptomAssessment();
        mockAssessment.setAiProvider("GEMINI");
        mockAssessment.setAiModel("gemini-3.5-flash-lite");
        mockAssessment.setAssessmentSource("AI_GEMINI");
        mockAssessment.setConfidence("High");
        mockAssessment.setUrgency("critical");
        mockAssessment.setOverallAssessment("Suspected FMD syndromic presentation.");
        mockAssessment.setReasoning("Oral vesicles and high fever in bovine.");
        mockAssessment.setPossibleConditions(List.of(
                new PossibleConditionDto("Suspected Foot and Mouth Disease", "High", "Lesions on dental pad.")
        ));

        when(geminiAiProvider.assessSymptoms(any())).thenReturn(mockAssessment);

        DiseaseReportResponseDto response = reportService.submitReport(createSampleRequest());

        assertNotNull(response);
        assertEquals("AI_GEMINI", response.getAssessmentSource());
        assertEquals("GEMINI", response.getAiProvider());
        assertEquals("gemini-3.5-flash-lite", response.getAiModel());
        assertEquals("critical", response.getPriority());
        assertEquals("High", response.getConfidence());
        assertEquals("Suspected FMD syndromic presentation.", response.getOverallAssessment());
        assertNotNull(response.getAiSuggestion());
        assertEquals(1, response.getAiSuggestion().getSuspectedConditions().size());
    }

    @Test
    @DisplayName("2. Gemini Failure/Timeout: Seamlessly falls back to DeterministicTriageEngine")
    void testSubmitReport_GeminiFailureFallsBackToDeterministic() {
        when(animalRepository.findById("anm_1")).thenReturn(Optional.of(createSampleCow()));
        when(geminiAiProvider.isAvailable()).thenReturn(true);
        when(geminiAiProvider.assessSymptoms(any())).thenThrow(new GeminiApiException("Read timed out", 408));

        DiseaseReportResponseDto response = reportService.submitReport(createSampleRequest());

        assertNotNull(response);
        assertEquals("DETERMINISTIC_FALLBACK", response.getAssessmentSource());
        assertEquals("DETERMINISTIC_FALLBACK", response.getAiProvider());
        assertEquals("deterministic-rules-v1.0", response.getAiModel());
        assertEquals("critical", response.getPriority());
        assertTrue(response.getRiskScore() >= 80);
        assertNotNull(response.getAiSuggestion());
        assertFalse(response.getAiSuggestion().getSuspectedConditions().isEmpty());
    }

    @Test
    @DisplayName("3. Gemini Unavailable/Disabled: Immediately uses DeterministicTriageEngine without calling Gemini")
    void testSubmitReport_GeminiDisabledUsesDeterministic() {
        when(animalRepository.findById("anm_1")).thenReturn(Optional.of(createSampleCow()));
        when(geminiAiProvider.isAvailable()).thenReturn(false);

        DiseaseReportResponseDto response = reportService.submitReport(createSampleRequest());

        assertNotNull(response);
        assertEquals("DETERMINISTIC_FALLBACK", response.getAssessmentSource());
        assertEquals("DETERMINISTIC_FALLBACK", response.getAiProvider());
        verify(geminiAiProvider, never()).assessSymptoms(any());
    }
}

