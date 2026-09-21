package org.pashupulse.modules.ai.gemini;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.pashupulse.config.GeminiProperties;
import org.pashupulse.config.SurveillanceZoneProperties;
import org.pashupulse.modules.advisory.rag.AdvisorySafetyValidator;
import org.pashupulse.modules.advisory.rag.GeneratedAdvisoryDto;
import org.pashupulse.modules.advisory.rag.KnowledgeChunk;
import org.pashupulse.modules.advisory.rag.AdvisoryContext;
import org.pashupulse.modules.ai.dto.StructuredSymptomAssessment;
import org.pashupulse.modules.ai.dto.SymptomAssessmentContext;
import org.pashupulse.modules.ai.gemini.dto.GeminiContent;
import org.pashupulse.modules.ai.gemini.dto.GeminiPart;
import org.pashupulse.modules.ai.gemini.dto.GeminiResponseDto;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class GeminiAiProviderTest {

    @Mock
    private GeminiClient geminiClient;

    private GeminiProperties properties;
    private AdvisorySafetyValidator safetyValidator;
    private SurveillanceZoneProperties zoneProperties;
    private ObjectMapper objectMapper;
    private GeminiAiProvider provider;

    @BeforeEach
    void setUp() {
        properties = new GeminiProperties();
        properties.setApiKey("valid-test-key");
        properties.setModel("gemini-3.5-flash-lite");
        properties.setEnabled(true);

        safetyValidator = new AdvisorySafetyValidator();
        zoneProperties = new SurveillanceZoneProperties();
        objectMapper = new ObjectMapper();

        provider = new GeminiAiProvider(geminiClient, properties, safetyValidator, zoneProperties, objectMapper);
    }

    private GeminiResponseDto createMockGeminiResponse(String jsonText) {
        GeminiResponseDto response = new GeminiResponseDto();
        GeminiResponseDto.Candidate candidate = new GeminiResponseDto.Candidate();
        GeminiContent content = new GeminiContent();
        content.setParts(List.of(new GeminiPart(jsonText)));
        candidate.setContent(content);
        response.setCandidates(List.of(candidate));
        return response;
    }

    @Test
    @DisplayName("1. Gemini Symptom Assessment: Parses valid structured JSON and assigns metadata")
    void testAssessSymptoms_Success() {
        String mockJson = """
                {
                  "possibleConditions": [
                    {
                      "condition": "Suspected Foot and Mouth Disease (FMD)",
                      "likelihood": "High",
                      "reason": "Vesicular oral lesions with high pyrexia in bovine."
                    }
                  ],
                  "overallAssessment": "Urgent syndromic presentation matching vesicular stomatitis or FMD.",
                  "confidence": "High",
                  "reasoning": "High fever combined with oral vesicles is pathognomonic for FMD.",
                  "recommendedChecks": [
                    "Inspect buccal mucosa and interdigital spaces."
                  ],
                  "biosecurityActions": [
                    "Isolate animal immediately from the herd."
                  ],
                  "urgency": "critical",
                  "veterinaryReviewRequired": true,
                  "language": "en"
                }
                """;

        when(geminiClient.generateContent(any())).thenReturn(createMockGeminiResponse(mockJson));

        SymptomAssessmentContext ctx = new SymptomAssessmentContext();
        ctx.setSpecies("cow");
        ctx.setSymptoms(List.of("fever", "mouth_blisters"));
        ctx.setDescription("High fever and oral blisters on gums.");

        StructuredSymptomAssessment assessment = provider.assessSymptoms(ctx);

        assertNotNull(assessment);
        assertEquals("GEMINI", assessment.getAiProvider());
        assertEquals("AI_GEMINI", assessment.getAssessmentSource());
        assertEquals("gemini-3.5-flash-lite", assessment.getAiModel());
        assertEquals("High", assessment.getConfidence());
        assertEquals("critical", assessment.getUrgency());
        assertEquals(1, assessment.getPossibleConditions().size());
        assertEquals("Suspected Foot and Mouth Disease (FMD)", assessment.getPossibleConditions().get(0).getCondition());
        assertTrue(assessment.isVeterinaryReviewRequired());
        assertNotNull(assessment.getDisclaimer());
    }

    @Test
    @DisplayName("2. Safety Sanitization: Strips unauthorized antibiotics and dosage from Gemini response")
    void testAssessSymptoms_SafetySanitizesAntibioticsAndDosage() {
        String unsafeJson = """
                {
                  "possibleConditions": [
                    {
                      "condition": "Suspected Bovine Respiratory Disease",
                      "likelihood": "Moderate",
                      "reason": "Give oxytetracycline 20 mg/kg immediately to cure."
                    }
                  ],
                  "overallAssessment": "Administer enrofloxacin intramuscular injection twice daily.",
                  "confidence": "Moderate",
                  "reasoning": "Standard antibiotic therapy required.",
                  "recommendedChecks": ["Check rectal temperature."],
                  "biosecurityActions": ["Quarantine shed."],
                  "urgency": "urgent",
                  "veterinaryReviewRequired": true
                }
                """;

        when(geminiClient.generateContent(any())).thenReturn(createMockGeminiResponse(unsafeJson));

        SymptomAssessmentContext ctx = new SymptomAssessmentContext();
        ctx.setSpecies("cow");
        ctx.setSymptoms(List.of("cough"));

        StructuredSymptomAssessment assessment = provider.assessSymptoms(ctx);

        assertNotNull(assessment);
        // Verify prescription drug names are sanitized
        assertFalse(assessment.getOverallAssessment().toLowerCase().contains("enrofloxacin"));
        assertFalse(assessment.getPossibleConditions().get(0).getReason().toLowerCase().contains("oxytetracycline"));
        // Verify dosage pattern is replaced
        assertFalse(assessment.getPossibleConditions().get(0).getReason().contains("20 mg/kg"));
        assertTrue(assessment.getPossibleConditions().get(0).getReason().contains("[Medication restricted"));
    }

    @Test
    @DisplayName("3. Malformed JSON Handling: Throws GeminiApiException 502")
    void testAssessSymptoms_MalformedJson() {
        when(geminiClient.generateContent(any())).thenReturn(createMockGeminiResponse("This is plain text, not JSON"));

        SymptomAssessmentContext ctx = new SymptomAssessmentContext();
        ctx.setSpecies("cow");

        GeminiApiException ex = assertThrows(GeminiApiException.class, () -> provider.assessSymptoms(ctx));
        assertEquals(502, ex.getStatusCode());
    }

    @Test
    @DisplayName("4. Grounded RAG Advisory: Synthesizes grounded advisory with DAHD citations")
    void testGenerateGroundedAdvisory_Farmer() {
        String mockAdvJson = """
                {
                  "title": "Immediate Biosecurity Advisory: Suspected FMD",
                  "summary": "Urgent protective guidelines for cloven-hoofed animals.",
                  "content": "Isolate the cow immediately and report to the dispensary.",
                  "escalationMessage": "Contact local veterinary officer immediately.",
                  "riskLevel": "CRITICAL",
                  "immediateActions": [
                    "Isolate animal in sheltered pen.",
                    "Apply mild potassium permanganate foot wash."
                  ],
                  "preventionActions": [
                    "Disinfect equipment with 4% sodium carbonate."
                  ]
                }
                """;

        when(geminiClient.generateContent(any())).thenReturn(createMockGeminiResponse(mockAdvJson));

        AdvisoryContext ctx = new AdvisoryContext();
        ctx.setSpecies("cow");
        ctx.setDistrict("Satara");
        ctx.setTargetRole("FARMER");

        KnowledgeChunk chunk = new KnowledgeChunk();
        chunk.setTitle("Foot and Mouth Disease (FMD) Biosecurity Standard Operating Procedure");
        chunk.setSummary("Pyrexia with oral vesicles.");

        GeneratedAdvisoryDto dto = provider.generateFarmerAdvisory(ctx, List.of(chunk));

        assertNotNull(dto);
        assertEquals("GEMINI", dto.getProvider());
        assertEquals("GEMINI_GROUNDED", dto.getGenerationMode());
        assertEquals("CRITICAL", dto.getRiskLevel());
        assertEquals("FARMER", dto.getRole());
        assertEquals(2, dto.getImmediateActions().size());
        assertNotNull(dto.getDisclaimer());
    }
}

