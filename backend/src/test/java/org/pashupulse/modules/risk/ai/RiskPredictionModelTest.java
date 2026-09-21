package org.pashupulse.modules.risk.ai;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

@DisplayName("AI Risk Prediction Model Unit Tests")
class RiskPredictionModelTest {

    private RiskPredictionModel model;

    @BeforeEach
    void setUp() {
        model = new RiskPredictionModel();
    }

    @Test
    @DisplayName("Metadata Constants are correctly configured for prototype transparency")
    void testModelMetadataConstants() {
        assertEquals("pashu-risk-v1.0-hybrid", RiskPredictionModel.MODEL_VERSION);
        assertEquals("PROTOTYPE", RiskPredictionModel.MODEL_MODE);
        assertEquals("LIMITED_REAL_DATA", RiskPredictionModel.DATASET_MODE);
        assertEquals("Next 7–14 Days", RiskPredictionModel.PREDICTION_WINDOW);
    }

    @Test
    @DisplayName("High case velocity and high critical urgency yields HIGH risk")
    void testHighRiskScenario() {
        RiskPredictionModel.ModelInferenceResult result = model.predict(
                14,   // caseCount7d
                0.85, // criticalUrgentRatio
                0.80, // dominantDiseaseVelocity
                0.70, // biosecurityDeficit
                0.60, // vaccinationVulnerability
                0.80, // spatialClusteringIndex
                0.75  // vectorStressIndex
        );

        assertNotNull(result);
        assertTrue(result.mlRiskScore >= 70, "Expected score >= 70, but got " + result.mlRiskScore);
        assertEquals("HIGH", result.predictedRiskLevel);
        assertFalse(result.contributions.isEmpty(), "Contributing factors must be explainable");

        // Check that recent case velocity is included among top factors
        boolean hasCaseVelocity = result.contributions.stream()
                .anyMatch(c -> c.getFeature().contains("Recent Case Velocity"));
        assertTrue(hasCaseVelocity, "Recent Case Velocity must be an active factor");
    }

    @Test
    @DisplayName("Zero cases and optimal biosecurity and vaccination yields LOW risk")
    void testLowRiskScenario() {
        RiskPredictionModel.ModelInferenceResult result = model.predict(
                0,    // caseCount7d
                0.0,  // criticalUrgentRatio
                0.0,  // dominantDiseaseVelocity
                0.1,  // biosecurityDeficit
                0.1,  // vaccinationVulnerability
                0.0,  // spatialClusteringIndex
                0.2   // vectorStressIndex
        );

        assertNotNull(result);
        assertTrue(result.mlRiskScore < 40, "Expected score < 40 for clean district, got " + result.mlRiskScore);
        assertEquals("LOW", result.predictedRiskLevel);
    }

    @Test
    @DisplayName("Score is strictly bounded between 5 and 100")
    void testScoreBoundaries() {
        // Extreme high
        RiskPredictionModel.ModelInferenceResult maxResult = model.predict(
                100, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0
        );
        assertTrue(maxResult.mlRiskScore <= 100);
        assertTrue(maxResult.mlRiskScore >= 70);

        // Extreme low
        RiskPredictionModel.ModelInferenceResult minResult = model.predict(
                0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0
        );
        assertTrue(minResult.mlRiskScore >= 5);
        assertTrue(minResult.mlRiskScore <= 30);
    }

    @Test
    @DisplayName("Generated factor explanations contain no unsupported claims")
    void testNoUnsupportedClaimsInGeneratedExplanations() {
        RiskPredictionModel.ModelInferenceResult result = model.predict(
                10, 0.9, 0.8, 0.7, 0.6, 0.8, 0.7
        );

        for (RiskFactorContribution factor : result.contributions) {
            String text = factor.getExplanation().toLowerCase();
            assertFalse(text.contains("virulence"), "Must not claim virulence without lab evidence: " + text);
            assertFalse(text.contains("proves outbreak"), "Must not claim proves outbreak: " + text);
            assertFalse(text.contains("confirmed outbreak"), "Must not claim confirmed outbreak: " + text);
        }
    }

    @Test
    @DisplayName("Custom configurable weights constructor works accurately")
    void testConfigurableWeightsConstructor() {
        RiskPredictionModel customModel = new RiskPredictionModel(
                -1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0
        );
        RiskPredictionModel.ModelInferenceResult result = customModel.predict(
                6, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5
        );
        assertNotNull(result);
        assertTrue(result.mlRiskScore >= 5 && result.mlRiskScore <= 100);
    }
}
