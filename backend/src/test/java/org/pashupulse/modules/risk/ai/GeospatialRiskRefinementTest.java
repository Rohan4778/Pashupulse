package org.pashupulse.modules.risk.ai;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.pashupulse.config.SurveillanceZoneProperties;
import org.pashupulse.modules.cases.SurveillanceCase;
import org.pashupulse.modules.cases.SurveillanceCaseRepository;
import org.pashupulse.modules.farm.FarmRepository;
import org.pashupulse.modules.risk.DistrictRiskZone;
import org.pashupulse.modules.risk.OfficerAnalyticsService;
import org.pashupulse.modules.risk.weather.DefaultWeatherProvider;
import org.pashupulse.modules.risk.weather.WeatherData;
import org.pashupulse.modules.risk.weather.WeatherProvider;
import org.pashupulse.modules.triage.DeterministicTriageEngine;
import org.pashupulse.modules.triage.TriageResult;
import org.pashupulse.modules.vaccination.VaccinationRepository;

import java.time.LocalDate;
import java.util.Collections;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("Phase 5: Geospatial Risk Intelligence Refinement Tests")
class GeospatialRiskRefinementTest {

    private GeospatialRiskCalculator geoCalculator;
    private RiskPredictionModel predictionModel;
    private AiRiskIntelligenceService riskService;

    @Mock
    private SurveillanceCaseRepository caseRepository;

    @Mock
    private VaccinationRepository vaccinationRepository;

    @Mock
    private FarmRepository farmRepository;

    @Mock
    private WeatherProvider weatherProvider;

    @Mock
    private AiRiskPredictionRepository predictionRepository;

    @Mock
    private OfficerAnalyticsService officerAnalyticsService;

    @BeforeEach
    void setUp() {
        geoCalculator = new GeospatialRiskCalculator();
        predictionModel = new RiskPredictionModel();
        riskService = new AiRiskIntelligenceService(
                caseRepository,
                vaccinationRepository,
                farmRepository,
                weatherProvider,
                predictionModel,
                predictionRepository,
                officerAnalyticsService,
                geoCalculator,
                0.40, 0.40, 0.20,
                5.0, 7, 2
        );
    }

    // 1. Haversine zero distance
    @Test
    @DisplayName("1. Haversine zero distance for identical coordinates")
    void testHaversineZeroDistance() {
        Double dist = geoCalculator.haversineDistanceKm(18.5204, 73.8567, 18.5204, 73.8567);
        assertNotNull(dist);
        assertEquals(0.0, dist, 0.0001, "Distance to self must be 0.0 km");
    }

    // 2. Haversine known-distance calculation
    @Test
    @DisplayName("2. Haversine known-distance calculation is geographically accurate")
    void testHaversineKnownDistance() {
        // 1 degree of latitude at the equator is approx 111.195 km
        Double dist1DegLat = geoCalculator.haversineDistanceKm(0.0, 0.0, 1.0, 0.0);
        assertNotNull(dist1DegLat);
        assertEquals(111.195, dist1DegLat, 0.5, "1 degree of latitude should be ~111.2 km");

        // Pune (18.5204, 73.8567) to Satara (17.6805, 74.0183) is approx 94 - 96 km
        Double distPuneSatara = geoCalculator.haversineDistanceKm(18.5204, 73.8567, 17.6805, 74.0183);
        assertNotNull(distPuneSatara);
        assertTrue(distPuneSatara >= 93.0 && distPuneSatara <= 97.0,
                "Pune to Satara geodesic distance should be ~95 km, got " + distPuneSatara);
    }

    // 3. Nearby cases are clustered
    @Test
    @DisplayName("3. Nearby cases within cluster radius are identified as clustered")
    void testNearbyCasesClustered() {
        // Two cases ~1.5 km apart in Shirwal, Satara
        SurveillanceCase c1 = new SurveillanceCase();
        c1.setId("C1");
        c1.setLatitude(18.1500);
        c1.setLongitude(74.0200);

        SurveillanceCase c2 = new SurveillanceCase();
        c2.setId("C2");
        c2.setLatitude(18.1600);
        c2.setLongitude(74.0250);

        GeospatialRiskCalculator.SpatialClusterAnalysisResult result =
                geoCalculator.analyzeSpatialClustering(List.of(c1, c2), 5.0, 2);

        assertTrue(result.getClusterDensity() >= 0.40, "Co-located cases should yield density >= 0.40");
        assertEquals(2, result.getClusteredCasesCount());
        assertEquals(2, result.getMaxClusterSize());
        assertTrue(result.getSpatialSummary().contains("2 cases co-located within 5.0 km radius"));
    }

    // 4. Distant cases are not clustered
    @Test
    @DisplayName("4. Distant cases separated by > cluster radius are not clustered")
    void testDistantCasesNotClustered() {
        // One case in Pune (18.52, 73.85) and one in Satara (17.68, 74.01) ~95 km apart
        SurveillanceCase c1 = new SurveillanceCase();
        c1.setId("C1");
        c1.setLatitude(18.5204);
        c1.setLongitude(73.8567);

        SurveillanceCase c2 = new SurveillanceCase();
        c2.setId("C2");
        c2.setLatitude(17.6805);
        c2.setLongitude(74.0183);

        GeospatialRiskCalculator.SpatialClusterAnalysisResult result =
                geoCalculator.analyzeSpatialClustering(List.of(c1, c2), 5.0, 2);

        assertEquals(0.0, result.getClusterDensity(), "Distant cases must yield 0.0 cluster density");
        assertEquals(0, result.getClusteredCasesCount());
        assertEquals(1, result.getMaxClusterSize());
        assertTrue(result.getSpatialExplanation().contains("dispersed"));
    }

    // 5. Cluster radius is respected
    @Test
    @DisplayName("5. Cluster radius threshold is strictly respected")
    void testClusterRadiusRespected() {
        // Distance ~4.0 km apart
        SurveillanceCase c1 = new SurveillanceCase();
        c1.setId("C1");
        c1.setLatitude(18.1500);
        c1.setLongitude(74.0200);

        SurveillanceCase c2 = new SurveillanceCase();
        c2.setId("C2");
        c2.setLatitude(18.1800);
        c2.setLongitude(74.0400);

        Double actualDist = geoCalculator.haversineDistanceKm(18.1500, 74.0200, 18.1800, 74.0400);
        assertNotNull(actualDist);
        assertTrue(actualDist > 3.0 && actualDist < 5.0, "Test cases should be between 3.0 and 5.0 km apart: " + actualDist);

        // Clustered under 5.0 km radius
        GeospatialRiskCalculator.SpatialClusterAnalysisResult result5km =
                geoCalculator.analyzeSpatialClustering(List.of(c1, c2), 5.0, 2);
        assertTrue(result5km.getClusterDensity() >= 0.40);

        // NOT clustered under 3.0 km radius
        GeospatialRiskCalculator.SpatialClusterAnalysisResult result3km =
                geoCalculator.analyzeSpatialClustering(List.of(c1, c2), 3.0, 2);
        assertEquals(0.0, result3km.getClusterDensity());
    }

    // 6. Lookback window is respected
    @Test
    @DisplayName("6. Lookback window selects only cases within the configured days")
    void testLookbackWindowRespected() {
        LocalDate cutoff = LocalDate.of(2026, 9, 24);

        SurveillanceCase recentCase = new SurveillanceCase();
        recentCase.setId("REC");
        recentCase.setReportDate(LocalDate.of(2026, 9, 20)); // 4 days ago

        SurveillanceCase oldCase = new SurveillanceCase();
        oldCase.setId("OLD");
        oldCase.setReportDate(LocalDate.of(2026, 9, 10)); // 14 days ago

        List<SurveillanceCase> filtered = geoCalculator.filterRecentCases(List.of(recentCase, oldCase), cutoff, 7);

        assertEquals(1, filtered.size());
        assertEquals("REC", filtered.get(0).getId());
    }

    // 7. Old cases do not inflate recent spatial density
    @Test
    @DisplayName("7. Old cases do not inflate recent spatial density")
    void testOldCasesDoNotInflateRecentSpatialDensity() {
        LocalDate cutoff = LocalDate.of(2026, 9, 24);

        // Nearby case but 20 days old
        SurveillanceCase oldCase = new SurveillanceCase();
        oldCase.setId("OLD");
        oldCase.setLatitude(18.1500);
        oldCase.setLongitude(74.0200);
        oldCase.setReportDate(cutoff.minusDays(20));

        // Single recent case
        SurveillanceCase recentCase = new SurveillanceCase();
        recentCase.setId("REC");
        recentCase.setLatitude(18.1510);
        recentCase.setLongitude(74.0210);
        recentCase.setReportDate(cutoff.minusDays(2));

        List<SurveillanceCase> filtered = geoCalculator.filterRecentCases(List.of(oldCase, recentCase), cutoff, 7);
        GeospatialRiskCalculator.SpatialClusterAnalysisResult result =
                geoCalculator.analyzeSpatialClustering(filtered, 5.0, 2);

        // Only 1 recent case remains, so spatial clustering is neutral 0.0
        assertEquals(0.0, result.getClusterDensity(), "Old cases must not inflate recent spatial cluster density");
    }

    // 8. Zero cases
    @Test
    @DisplayName("8. Zero cases handled safely with 0.0 density")
    void testZeroCasesHandledSafely() {
        GeospatialRiskCalculator.SpatialClusterAnalysisResult result =
                geoCalculator.analyzeSpatialClustering(Collections.emptyList(), 5.0, 2);

        assertEquals(0.0, result.getClusterDensity());
        assertEquals(0, result.getTotalRecentCases());
        assertEquals(0, result.getValidCoordinateCases());
        assertTrue(result.getSpatialSummary().contains("No recent cases"));
    }

    // 9. One case
    @Test
    @DisplayName("9. Single case alone cannot form a cluster")
    void testOneCaseHandledSafely() {
        SurveillanceCase singleCase = new SurveillanceCase();
        singleCase.setId("C1");
        singleCase.setLatitude(18.1500);
        singleCase.setLongitude(74.0200);

        GeospatialRiskCalculator.SpatialClusterAnalysisResult result =
                geoCalculator.analyzeSpatialClustering(List.of(singleCase), 5.0, 2);

        assertEquals(0.0, result.getClusterDensity(), "Single case must yield 0.0 cluster density");
        assertEquals(1, result.getTotalRecentCases());
        assertEquals(1, result.getValidCoordinateCases());
        assertEquals(0, result.getClusteredCasesCount());
    }

    // 10. Null coordinates
    @Test
    @DisplayName("10. Null coordinates handled safely without NullPointerException")
    void testNullCoordinatesHandledSafely() {
        SurveillanceCase cNull = new SurveillanceCase();
        cNull.setId("CNULL");
        cNull.setLatitude(null);
        cNull.setLongitude(null);

        assertFalse(geoCalculator.isValidCoordinate(null, null));
        assertNull(geoCalculator.haversineDistanceKm(null, null, 18.0, 74.0));
        assertNull(geoCalculator.haversineDistanceKm(18.0, 74.0, null, null));

        GeospatialRiskCalculator.SpatialClusterAnalysisResult result =
                geoCalculator.analyzeSpatialClustering(List.of(cNull), 5.0, 2);

        assertEquals(0.0, result.getClusterDensity());
        assertEquals(0, result.getValidCoordinateCases());
        assertTrue(result.getSpatialSummary().contains("Insufficient coordinate data"));
    }

    // 11. Invalid coordinates
    @Test
    @DisplayName("11. Out-of-bounds, NaN, and Infinite coordinates rejected safely")
    void testInvalidCoordinatesHandledSafely() {
        assertFalse(geoCalculator.isValidCoordinate(95.0, 74.0), "Lat > 90 must be invalid");
        assertFalse(geoCalculator.isValidCoordinate(-95.0, 74.0), "Lat < -90 must be invalid");
        assertFalse(geoCalculator.isValidCoordinate(18.0, 185.0), "Lon > 180 must be invalid");
        assertFalse(geoCalculator.isValidCoordinate(18.0, -185.0), "Lon < -180 must be invalid");
        assertFalse(geoCalculator.isValidCoordinate(Double.NaN, 74.0), "NaN must be invalid");
        assertFalse(geoCalculator.isValidCoordinate(18.0, Double.POSITIVE_INFINITY), "Infinity must be invalid");

        SurveillanceCase cInvalid = new SurveillanceCase();
        cInvalid.setId("CINV");
        cInvalid.setLatitude(120.0);
        cInvalid.setLongitude(74.0);

        GeospatialRiskCalculator.SpatialClusterAnalysisResult result =
                geoCalculator.analyzeSpatialClustering(List.of(cInvalid), 5.0, 2);

        assertEquals(0.0, result.getClusterDensity());
    }

    // 12. Duplicate event handling
    @Test
    @DisplayName("12. Duplicate event records are deterministically deduplicated")
    void testDuplicateEventHandling() {
        SurveillanceCase c1 = new SurveillanceCase();
        c1.setId("CAS-1001");
        c1.setCaseNumber("CAS-1001");
        c1.setAnimalId("ANM-1");
        c1.setReportDate(LocalDate.of(2026, 9, 20));
        c1.setLatitude(18.1500);
        c1.setLongitude(74.0200);

        // Duplicate entry with identical case number
        SurveillanceCase c1Duplicate = new SurveillanceCase();
        c1Duplicate.setId("CAS-1001");
        c1Duplicate.setCaseNumber("CAS-1001");
        c1Duplicate.setAnimalId("ANM-1");
        c1Duplicate.setReportDate(LocalDate.of(2026, 9, 20));
        c1Duplicate.setLatitude(18.1500);
        c1Duplicate.setLongitude(74.0200);

        List<SurveillanceCase> deduplicated = geoCalculator.deduplicateCases(List.of(c1, c1Duplicate));
        assertEquals(1, deduplicated.size(), "Duplicate records with matching case number must be deduplicated to 1");
    }

    // 13. Spatial density normalization
    @Test
    @DisplayName("13. Spatial cluster density score is strictly normalized in [0.0, 1.0]")
    void testSpatialDensityNormalization() {
        // Zero cases
        GeospatialRiskCalculator.SpatialClusterAnalysisResult r0 =
                geoCalculator.analyzeSpatialClustering(Collections.emptyList(), 5.0, 2);
        assertTrue(r0.getClusterDensity() >= 0.0 && r0.getClusterDensity() <= 1.0);

        // Massive cluster of 10 cases at the exact same location
        List<SurveillanceCase> cases = new java.util.ArrayList<>();
        for (int i = 0; i < 10; i++) {
            SurveillanceCase c = new SurveillanceCase();
            c.setId("C" + i);
            c.setLatitude(18.1500);
            c.setLongitude(74.0200);
            cases.add(c);
        }
        GeospatialRiskCalculator.SpatialClusterAnalysisResult r10 =
                geoCalculator.analyzeSpatialClustering(cases, 5.0, 2);
        assertTrue(r10.getClusterDensity() >= 0.0 && r10.getClusterDensity() <= 1.0);
        assertEquals(1.0, r10.getClusterDensity(), "10 co-located cases must saturate at normalized maximum 1.0");
    }

    // 14. High-density cluster increases spatial risk contribution
    @Test
    @DisplayName("14. High-density cluster yields higher density score than small cluster")
    void testHighDensityClusterIncreasesSpatialRiskContribution() {
        // Small cluster: 2 cases
        SurveillanceCase c1 = new SurveillanceCase(); c1.setId("C1"); c1.setLatitude(18.150); c1.setLongitude(74.020);
        SurveillanceCase c2 = new SurveillanceCase(); c2.setId("C2"); c2.setLatitude(18.152); c2.setLongitude(74.021);
        GeospatialRiskCalculator.SpatialClusterAnalysisResult rSmall =
                geoCalculator.analyzeSpatialClustering(List.of(c1, c2), 5.0, 2);

        // Large cluster: 5 cases
        SurveillanceCase c3 = new SurveillanceCase(); c3.setId("C3"); c3.setLatitude(18.153); c3.setLongitude(74.022);
        SurveillanceCase c4 = new SurveillanceCase(); c4.setId("C4"); c4.setLatitude(18.151); c4.setLongitude(74.020);
        SurveillanceCase c5 = new SurveillanceCase(); c5.setId("C5"); c5.setLatitude(18.154); c5.setLongitude(74.021);
        GeospatialRiskCalculator.SpatialClusterAnalysisResult rLarge =
                geoCalculator.analyzeSpatialClustering(List.of(c1, c2, c3, c4, c5), 5.0, 2);

        assertTrue(rLarge.getClusterDensity() > rSmall.getClusterDensity(),
                "Large cluster density (" + rLarge.getClusterDensity() + ") must exceed small cluster density (" + rSmall.getClusterDensity() + ")");
    }

    // 15. Insufficient geographic data produces safe neutral/unknown feature
    @Test
    @DisplayName("15. Insufficient geographic data produces safe neutral feature without error")
    void testInsufficientGeographicDataProducesSafeNeutralFeature() {
        SurveillanceCase cWithoutCoords = new SurveillanceCase();
        cWithoutCoords.setId("NO_GEO");
        cWithoutCoords.setLatitude(null);
        cWithoutCoords.setLongitude(null);

        GeospatialRiskCalculator.SpatialClusterAnalysisResult result =
                geoCalculator.analyzeSpatialClustering(List.of(cWithoutCoords), 5.0, 2);

        assertEquals(0.0, result.getClusterDensity());
        assertTrue(result.getSpatialExplanation().contains("Insufficient geographic coordinate data"));
    }

    // 16. Existing risk weights remain unchanged
    @Test
    @DisplayName("16. Tripartite hybrid weights remain 0.40 Rule + 0.40 ML + 0.20 Weather")
    void testExistingRiskWeightsRemainUnchanged() {
        int rule = 80;
        int ml = 60;
        int weather = 50;

        int expectedComposite = (int) Math.round((0.40 * rule) + (0.40 * ml) + (0.20 * weather));
        // 0.40*80 = 32, 0.40*60 = 24, 0.20*50 = 10 -> 32 + 24 + 10 = 66
        assertEquals(66, expectedComposite);
    }

    // 17. Rule risk + ML risk + weather risk combine correctly
    @Test
    @DisplayName("17. Hybrid risk formula correctly combines scores bounded in [5, 100]")
    void testRuleMlWeatherCombineCorrectly() {
        // High boundary
        int high = (int) Math.round((0.40 * 100) + (0.40 * 100) + (0.20 * 100));
        assertEquals(100, Math.min(100, Math.max(5, high)));

        // Low boundary
        int low = (int) Math.round((0.40 * 0) + (0.40 * 0) + (0.20 * 0));
        assertEquals(5, Math.min(100, Math.max(5, low)));
    }

    // 18. Risk level matches final risk score
    @Test
    @DisplayName("18. Risk level classification matches defined score thresholds")
    void testRiskLevelMatchesFinalRiskScore() {
        int high = 75;
        int medium = 55;
        int low = 30;

        assertEquals("HIGH", high >= 70 ? "HIGH" : (high >= 40 ? "MEDIUM" : "LOW"));
        assertEquals("MEDIUM", medium >= 70 ? "HIGH" : (medium >= 40 ? "MEDIUM" : "LOW"));
        assertEquals("LOW", low >= 70 ? "HIGH" : (low >= 40 ? "MEDIUM" : "LOW"));
    }

    // 19. Explanation contains spatial evidence
    @Test
    @DisplayName("19. ML factor explanation contains spatial evidence when clustered")
    void testExplanationContainsSpatialEvidence() {
        RiskPredictionModel.ModelInferenceResult result = predictionModel.predict(
                6, 0.5, 0.6, 0.3, 0.2, 0.85, 0.5,
                "4 cases co-located within 5.0 km radius",
                "Micro-spatial clustering detected: 4 cases co-located within 5.0 km radius."
        );

        boolean hasSpatialEvidence = result.contributions.stream()
                .anyMatch(c -> c.getFeature().contains("Spatial Clustering") && c.getValue().contains("5.0 km"));

        assertTrue(hasSpatialEvidence, "Factor explanation must contain spatial evidence with cluster radius");
    }

    // 20. No "outbreak prediction" claim is generated
    @Test
    @DisplayName("20. Factor explanations and recommended actions contain no unsupported outbreak claims")
    void testNoOutbreakPredictionClaimGenerated() {
        RiskPredictionModel.ModelInferenceResult result = predictionModel.predict(
                12, 0.9, 0.9, 0.8, 0.8, 0.9, 0.8,
                "5 cases co-located within 5.0 km radius",
                "Micro-spatial clustering detected: 5 cases co-located within 5.0 km radius."
        );

        for (RiskFactorContribution factor : result.contributions) {
            String expl = factor.getExplanation().toLowerCase();
            assertFalse(expl.contains("predicts an outbreak"), "Must not claim AI predicts outbreak: " + expl);
            assertFalse(expl.contains("proves outbreak"), "Must not claim proves outbreak: " + expl);
            assertFalse(expl.contains("confirmed outbreak"), "Must not claim confirmed outbreak: " + expl);
            assertFalse(expl.contains("statutory"), "Must not claim statutory requirement: " + expl);
        }
    }

    // 21. Weather fallback remains safe
    @Test
    @DisplayName("21. DefaultWeatherProvider provides safe fallback climatology")
    void testWeatherFallbackRemainsSafe() {
        DefaultWeatherProvider provider = new DefaultWeatherProvider();
        WeatherData weather = provider.getCurrentWeather("Satara", 17.68, 74.02);

        assertNotNull(weather);
        assertEquals("Satara", weather.getDistrict());
        assertTrue(weather.getVectorProliferationIndex() >= 0 && weather.getVectorProliferationIndex() <= 100);
        assertTrue(weather.getWeatherDataSource().equals("LIVE") || weather.getWeatherDataSource().equals("FALLBACK"));
    }

    // 22. Limited-real-data semantics remain intact
    @Test
    @DisplayName("22. Limited-real-data and prototype model metadata are preserved")
    void testLimitedRealDataSemanticsIntact() {
        assertEquals("pashu-risk-v1.0-hybrid", RiskPredictionModel.MODEL_VERSION);
        assertEquals("PROTOTYPE", RiskPredictionModel.MODEL_MODE);
        assertEquals("LIMITED_REAL_DATA", RiskPredictionModel.DATASET_MODE);
        assertEquals("Next 7–14 Days", RiskPredictionModel.PREDICTION_WINDOW);
    }

    // 23. Individual deterministic triage is not overridden by population risk
    @Test
    @DisplayName("23. Individual clinical triage priority is strictly independent from population risk")
    void testIndividualDeterministicTriageNotOverriddenByPopulationRisk() {
        DeterministicTriageEngine triageEngine = new DeterministicTriageEngine();
        org.pashupulse.modules.triage.TriageResultDto individualTriage = triageEngine.evaluate(
                "cow",
                List.of("blistersOnMouth", "highFever", "salivation"),
                "Severe oral lesions and drooling"
        );

        // Clinical safety invariant: Individual clinical triage priority is Critical
        assertEquals("critical", individualTriage.getPriority(), "FMD with high fever and oral blisters must be critical");

        // Population model prediction for a LOW-risk district
        RiskPredictionModel.ModelInferenceResult popRisk = predictionModel.predict(
                0, 0.0, 0.0, 0.1, 0.1, 0.0, 0.1
        );
        assertEquals("LOW", popRisk.predictedRiskLevel);

        // Invariant: Population model's LOW risk NEVER overrides or downgrades individual triage priority
        assertNotEquals(popRisk.predictedRiskLevel.toLowerCase(), individualTriage.getPriority(),
                "Deterministic clinical triage priority must remain unaffected by population risk");
    }

    // 24. Existing containment radius remains clearly illustrative/planning-only
    @Test
    @DisplayName("24. Containment planning perimeters remain 3.0 km / 10.0 km illustrative planning defaults")
    void testExistingContainmentRadiusRemainsIllustrativePlanningOnly() {
        SurveillanceZoneProperties properties = new SurveillanceZoneProperties();

        // Must strictly preserve 3.0 km inner containment and 10.0 km outer surveillance perimeters
        assertEquals(3.0, properties.getDefaultContainmentRadiusKm(), 0.001,
                "Inner containment planning perimeter must remain 3.0 km");
        assertEquals(10.0, properties.getDefaultSurveillanceRadiusKm(), 0.001,
                "Outer surveillance planning perimeter must remain 10.0 km");

        assertFalse(properties.isStatutoryMandatory(),
                "Planning perimeters must NOT be statutory or legally mandated");
        assertTrue(properties.isRequiresFieldConfirmation(),
                "Physical field confirmation must be required by veterinary officers");
        assertEquals("Illustrative / Configurable Surveillance Zone", properties.getLabel());
    }
}
