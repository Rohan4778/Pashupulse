package org.pashupulse.modules.advisory.rag;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.pashupulse.modules.cases.SurveillanceCase;
import org.pashupulse.modules.cases.SurveillanceCaseRepository;
import org.pashupulse.modules.risk.ai.AiRiskIntelligenceService;
import org.pashupulse.modules.risk.ai.AiRiskPredictionDto;
import org.pashupulse.modules.risk.ai.RiskFactorContribution;
import org.springframework.security.access.AccessDeniedException;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AdvisoryGenerationServiceTest {

    @Mock
    private RagAdvisoryRepository ragAdvisoryRepository;

    @Mock
    private SurveillanceCaseRepository caseRepository;

    @Mock
    private AiRiskIntelligenceService riskIntelligenceService;

    private KnowledgeRetriever knowledgeRetriever;
    private AdvisorySafetyValidator safetyValidator;
    private AiAdvisoryProvider advisoryProvider;
    private AdvisoryGenerationService generationService;
    private ObjectMapper objectMapper;

    @BeforeEach
    void setUp() {
        knowledgeRetriever = new DefaultKnowledgeRetriever();
        safetyValidator = new AdvisorySafetyValidator();
        advisoryProvider = new LocalGroundedAdvisoryProvider(safetyValidator);
        objectMapper = new ObjectMapper();

        generationService = new AdvisoryGenerationService(
                knowledgeRetriever,
                advisoryProvider,
                safetyValidator,
                ragAdvisoryRepository,
                caseRepository,
                riskIntelligenceService,
                objectMapper
        );
    }

    @Test
    @DisplayName("Should generate Farmer advisory with DAHD citations and mandatory disclaimer")
    void testGenerateFarmerAdvisory() {
        AdvisoryContext context = new AdvisoryContext();
        context.setSpecies("cow");
        context.setSymptoms(List.of("fever", "mouth blisters", "salivation"));
        context.setSuspectedCondition("Suspected Foot and Mouth Disease (FMD)");
        context.setLanguage("en");

        GeneratedAdvisoryDto result = generationService.generateFarmerAdvisory(context);

        assertNotNull(result);
        assertEquals("FARMER", result.getRole());
        assertEquals("RAG_GROUNDED", result.getGenerationMode());
        assertEquals("LOCAL_GROUNDED", result.getProvider());
        assertEquals("pashupulse-rag-v1.1", result.getModelVersion());
        assertTrue(result.getEvidenceCount() > 0);
        assertNotNull(result.getSources());
        assertFalse(result.getSources().isEmpty());
        assertEquals(AdvisorySafetyValidator.MANDATORY_DISCLAIMER_FARMER, result.getDisclaimer());
        assertTrue(result.getImmediateActions().stream().anyMatch(a -> a.toLowerCase().contains("isolate")));
        verify(ragAdvisoryRepository, times(1)).save(any());
    }

    @Test
    @DisplayName("Should block Farmer from accessing another farmer's case advisory (RBAC)")
    void testFarmerCannotAccessOtherFarmerCase() {
        SurveillanceCase otherFarmerCase = new SurveillanceCase();
        otherFarmerCase.setId("CAS-9999");
        otherFarmerCase.setFarmerMobile("9999999999"); // Belongs to different farmer
        otherFarmerCase.setAnimalType("cow");
        otherFarmerCase.setSymptoms("fever");

        when(caseRepository.findById("CAS-9999")).thenReturn(Optional.of(otherFarmerCase));

        AdvisoryContext context = new AdvisoryContext();
        context.setCaseId("CAS-9999");
        context.setCallerMobile("9876543210"); // Authenticated farmer

        assertThrows(AccessDeniedException.class, () -> {
            generationService.generateFarmerAdvisory(context);
        }, "Should reject access when caller mobile does not match case owner");
    }

    @Test
    @DisplayName("Should allow Vet to generate clinical summary with Decision Support disclaimer")
    void testGenerateVetSummary() {
        SurveillanceCase testCase = new SurveillanceCase();
        testCase.setId("CAS-1055");
        testCase.setFarmerMobile("9876543210");
        testCase.setAnimalType("cow");
        testCase.setSymptoms("fever, mouth blisters");
        testCase.setSuspectedCondition("Suspected Foot and Mouth Disease (FMD)");
        testCase.setPriority("critical");
        testCase.setDistrict("Satara");

        when(caseRepository.findById("CAS-1055")).thenReturn(Optional.of(testCase));

        GeneratedAdvisoryDto result = generationService.generateVetSummary("CAS-1055", "en", "9876543211");

        assertNotNull(result);
        assertEquals("VET", result.getRole());
        assertEquals("CRITICAL", result.getRiskLevel());
        assertEquals(AdvisorySafetyValidator.MANDATORY_DISCLAIMER_VET, result.getDisclaimer());
        assertTrue(result.getTitle().contains("Clinical Differential"));
        verify(ragAdvisoryRepository, times(1)).save(any());
    }

    @Test
    @DisplayName("Should generate Officer advisory integrating AI risk without asserting confirmed outbreak")
    void testGenerateOfficerAdvisoryWithAiRisk() {
        AiRiskPredictionDto prediction = new AiRiskPredictionDto();
        prediction.setDistrict("Satara");
        prediction.setRiskScore(95);
        prediction.setRiskLevel("HIGH");
        RiskFactorContribution factor = new RiskFactorContribution("FMD", "Active cluster", "HIGH", "45%", "Cluster");
        prediction.setTopContributingFactors(List.of(factor));

        when(riskIntelligenceService.getPredictionForDistrict("Satara")).thenReturn(prediction);

        GeneratedAdvisoryDto result = generationService.generateOfficerAdvisory("Satara", "en");

        assertNotNull(result);
        assertEquals("OFFICER", result.getRole());
        assertEquals("HIGH", result.getRiskLevel());
        assertTrue(result.getSummary().contains("95/100"));
        assertTrue(result.getSummary().contains("does NOT confirm a biological disease outbreak"));
        assertFalse(result.getSummary().contains("95% chance of outbreak"));
        assertEquals(AdvisorySafetyValidator.MANDATORY_DISCLAIMER_OFFICER, result.getDisclaimer());
        assertEquals(3.0, result.getContainmentRadiusKm());
        assertEquals(10.0, result.getSurveillanceRadiusKm());
        assertTrue(result.getImmediateActions().stream().anyMatch(a -> a.contains("Rapid Response")));
        assertTrue(result.getImmediateActions().stream().anyMatch(a -> a.contains("illustrative/configurable surveillance zones")));
        assertTrue(result.getPreventionActions().stream().anyMatch(a -> a.contains("physical verification and formal delineation")));
        verify(ragAdvisoryRepository, times(1)).save(any());
    }
}

