package org.pashupulse.modules.risk.ai;

import org.pashupulse.common.exception.ResourceNotFoundException;
import org.pashupulse.modules.cases.SurveillanceCase;
import org.pashupulse.modules.cases.SurveillanceCaseRepository;
import org.pashupulse.modules.farm.Farm;
import org.pashupulse.modules.farm.FarmRepository;
import org.pashupulse.modules.risk.DistrictRiskZone;
import org.pashupulse.modules.risk.OfficerAnalyticsService;
import org.pashupulse.modules.risk.weather.WeatherData;
import org.pashupulse.modules.risk.weather.WeatherProvider;
import org.pashupulse.modules.vaccination.VaccinationRecord;
import org.pashupulse.modules.vaccination.VaccinationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AiRiskIntelligenceService {

    private final SurveillanceCaseRepository caseRepository;
    private final VaccinationRepository vaccinationRepository;
    private final FarmRepository farmRepository;
    private final WeatherProvider weatherProvider;
    private final RiskPredictionModel predictionModel;
    private final AiRiskPredictionRepository predictionRepository;
    private final OfficerAnalyticsService officerAnalyticsService;
    private final GeospatialRiskCalculator geospatialRiskCalculator;

    // Configurable weights for tripartite hybrid risk formula (Default: 0.40 Rule + 0.40 ML + 0.20 Weather)
    private final double ruleWeight;
    private final double mlWeight;
    private final double weatherWeight;

    // Configurable spatial clustering parameters (separate from illustrative planning perimeters)
    private final double clusterRadiusKm;
    private final int lookbackDays;
    private final int minimumCases;

    @Autowired
    public AiRiskIntelligenceService(
            SurveillanceCaseRepository caseRepository,
            VaccinationRepository vaccinationRepository,
            FarmRepository farmRepository,
            WeatherProvider weatherProvider,
            RiskPredictionModel predictionModel,
            AiRiskPredictionRepository predictionRepository,
            OfficerAnalyticsService officerAnalyticsService,
            GeospatialRiskCalculator geospatialRiskCalculator,
            @Value("${pashupulse.risk.hybrid.rule-weight:0.40}") double ruleWeight,
            @Value("${pashupulse.risk.hybrid.ml-weight:0.40}") double mlWeight,
            @Value("${pashupulse.risk.hybrid.weather-weight:0.20}") double weatherWeight,
            @Value("${pashupulse.risk.spatial.cluster-radius-km:5.0}") double clusterRadiusKm,
            @Value("${pashupulse.risk.spatial.lookback-days:7}") int lookbackDays,
            @Value("${pashupulse.risk.spatial.minimum-cases:2}") int minimumCases) {
        this.caseRepository = caseRepository;
        this.vaccinationRepository = vaccinationRepository;
        this.farmRepository = farmRepository;
        this.weatherProvider = weatherProvider;
        this.predictionModel = predictionModel;
        this.predictionRepository = predictionRepository;
        this.officerAnalyticsService = officerAnalyticsService;
        this.geospatialRiskCalculator = geospatialRiskCalculator;
        this.ruleWeight = ruleWeight;
        this.mlWeight = mlWeight;
        this.weatherWeight = weatherWeight;
        this.clusterRadiusKm = clusterRadiusKm;
        this.lookbackDays = lookbackDays;
        this.minimumCases = minimumCases;
    }

    public AiRiskIntelligenceService(
            SurveillanceCaseRepository caseRepository,
            VaccinationRepository vaccinationRepository,
            FarmRepository farmRepository,
            WeatherProvider weatherProvider,
            RiskPredictionModel predictionModel,
            AiRiskPredictionRepository predictionRepository,
            OfficerAnalyticsService officerAnalyticsService,
            double ruleWeight,
            double mlWeight,
            double weatherWeight) {
        this(caseRepository, vaccinationRepository, farmRepository, weatherProvider,
                predictionModel, predictionRepository, officerAnalyticsService,
                new GeospatialRiskCalculator(), ruleWeight, mlWeight, weatherWeight,
                5.0, 7, 2);
    }

    public List<AiRiskPredictionDto> getAllPredictions() {
        return getAllPredictions(LocalDate.now());
    }

    public List<AiRiskPredictionDto> getAllPredictions(LocalDate cutoffDate) {
        List<DistrictRiskZone> zones = officerAnalyticsService.getDistrictRiskZones();
        List<AiRiskPredictionDto> predictions = new ArrayList<>();

        for (DistrictRiskZone zone : zones) {
            AiRiskPredictionDto pred = computeDistrictPrediction(
                    zone.getDistrict(),
                    zone.getLatitude(),
                    zone.getLongitude(),
                    zone.getRiskScore(),
                    cutoffDate
            );
            predictions.add(pred);
        }

        // Sort by composite riskScore descending
        predictions.sort((a, b) -> Integer.compare(b.getRiskScore(), a.getRiskScore()));
        return predictions;
    }

    public AiRiskPredictionDto getPredictionForDistrict(String district) {
        return getPredictionForDistrict(district, LocalDate.now());
    }

    public AiRiskPredictionDto getPredictionForDistrict(String district, LocalDate cutoffDate) {
        if (district == null || district.trim().isBlank()) {
            throw new ResourceNotFoundException("District name cannot be null or empty.");
        }

        List<DistrictRiskZone> zones = officerAnalyticsService.getDistrictRiskZones();
        DistrictRiskZone targetZone = zones.stream()
                .filter(z -> z.getDistrict().equalsIgnoreCase(district.trim()))
                .findFirst()
                .orElse(null);

        if (targetZone == null) {
            throw new ResourceNotFoundException("District '" + district + "' is not recognized in the Maharashtra epidemiological surveillance registry.");
        }

        return computeDistrictPrediction(
                targetZone.getDistrict(),
                targetZone.getLatitude(),
                targetZone.getLongitude(),
                targetZone.getRiskScore(),
                cutoffDate
        );
    }

    /**
     * Compute hybrid risk prediction with strict temporal cutoff to prevent data leakage.
     * Records with timestamp or reportDate after cutoffDate are strictly excluded from feature calculation.
     */
    private AiRiskPredictionDto computeDistrictPrediction(
            String district,
            double lat,
            double lon,
            int ruleScore,
            LocalDate cutoffDate) {

        final LocalDate effectiveCutoff = cutoffDate != null ? cutoffDate : LocalDate.now();

        // Data Leakage Safeguard & Event Deduplication:
        // 1. Deduplicate cases deterministically across potential duplicate workflow records
        // 2. Select only cases reported on or before effectiveCutoff
        List<SurveillanceCase> allCases = caseRepository.findAll();
        List<SurveillanceCase> deduplicatedCases = geospatialRiskCalculator.deduplicateCases(allCases);

        List<SurveillanceCase> districtCases = deduplicatedCases.stream()
                .filter(c -> c.getDistrict() != null && c.getDistrict().equalsIgnoreCase(district))
                .filter(c -> c.getReportDate() != null && !c.getReportDate().isAfter(effectiveCutoff))
                .toList();

        // 1. Feature: Recent case count in the configured lookback window prior to cutoff [cutoff - lookbackDays, cutoff]
        List<SurveillanceCase> recentCases = geospatialRiskCalculator.filterRecentCases(districtCases, effectiveCutoff, lookbackDays);
        int caseCount7d = recentCases.size();

        // 2. Feature: Critical / Urgent Ratio (computed strictly from past/present cases)
        double criticalUrgentRatio = 0.0;
        if (!districtCases.isEmpty()) {
            long critUrgent = districtCases.stream()
                    .filter(c -> "critical".equalsIgnoreCase(c.getPriority()) || "urgent".equalsIgnoreCase(c.getPriority()))
                    .count();
            criticalUrgentRatio = (double) critUrgent / districtCases.size();
        }

        // 3. Feature: Dominant Disease Velocity / Concentration
        double dominantDiseaseVelocity = 0.0;
        if (!districtCases.isEmpty()) {
            Map<String, Long> condCounts = districtCases.stream()
                    .map(c -> c.getSuspectedCondition() != null ? c.getSuspectedCondition() : "General")
                    .collect(Collectors.groupingBy(s -> s, Collectors.counting()));
            long maxCount = condCounts.values().stream().max(Long::compare).orElse(0L);
            dominantDiseaseVelocity = (double) maxCount / districtCases.size();
        }

        // 4. Feature: Biosecurity Deficit (from registered farm audits)
        double biosecurityDeficit = 0.28; // default baseline for un-audited sectors
        List<Farm> farms = farmRepository.findByDistrict(district);
        if (!farms.isEmpty()) {
            double avgBio = farms.stream()
                    .mapToInt(f -> f.getBiosecurityScore() != null ? f.getBiosecurityScore() : 70)
                    .average()
                    .orElse(70.0);
            biosecurityDeficit = Math.max(0.0, (100.0 - avgBio) / 100.0);
        }

        // 5. Feature: Vaccination Vulnerability (filtered strictly on or before cutoff date)
        double vaccinationVulnerability = 0.15; // default 85% coverage baseline
        List<VaccinationRecord> vaxRecords = vaccinationRepository.findByDistrict(district);
        if (!vaxRecords.isEmpty()) {
            long completed = vaxRecords.stream()
                    .filter(v -> "completed".equalsIgnoreCase(v.getStatus()))
                    .filter(v -> v.getCompletedDate() == null || !v.getCompletedDate().isAfter(effectiveCutoff))
                    .count();
            double coverage = (double) completed / vaxRecords.size();
            vaccinationVulnerability = Math.max(0.0, 1.0 - coverage);
        }

        // 6. Feature: Micro-Spatial Clustering Index via Haversine Geodesic Analysis
        GeospatialRiskCalculator.SpatialClusterAnalysisResult spatialResult =
                geospatialRiskCalculator.analyzeSpatialClustering(recentCases, clusterRadiusKm, minimumCases);
        double spatialClustering = spatialResult.getClusterDensity();

        // 7. Feature: Agro-Climatic Vector Stress
        WeatherData weather = weatherProvider.getCurrentWeather(district, lat, lon);
        int weatherScore = weather.getVectorProliferationIndex();
        double vectorStress = (double) weatherScore / 100.0;

        // Run Pure-Java Logistic Regression Model with Spatial Evidence
        RiskPredictionModel.ModelInferenceResult mlResult = predictionModel.predict(
                caseCount7d,
                criticalUrgentRatio,
                dominantDiseaseVelocity,
                biosecurityDeficit,
                vaccinationVulnerability,
                spatialClustering,
                vectorStress,
                spatialResult.getSpatialSummary(),
                spatialResult.getSpatialExplanation()
        );

        int mlScore = mlResult.mlRiskScore;

        // Compute Tripartite Hybrid Risk with configurable weights
        int compositeScore = (int) Math.round((ruleWeight * ruleScore) + (mlWeight * mlScore) + (weatherWeight * weatherScore));
        compositeScore = Math.max(5, Math.min(100, compositeScore));

        String finalLevel = compositeScore >= 70 ? "HIGH" : (compositeScore >= 40 ? "MEDIUM" : "LOW");

        // Formulate human-in-the-loop recommended action (decision support only)
        String recommendedAction;
        if (compositeScore >= 70) {
            recommendedAction = "Elevated surveillance risk detected by prototype model. Veterinary officer review recommended: evaluate targeted ring vaccination perimeter, review cloven-hoofed transit advisories, and inspect local biosecurity.";
        } else if (compositeScore >= 40) {
            recommendedAction = "Moderate surveillance watch. Veterinary officer review recommended: maintain active monitoring in focal villages and audit farmer biosecurity compliance.";
        } else {
            recommendedAction = "Baseline surveillance parameters normal. Continue scheduled prophylactic monitoring and routine NADCP vaccination drives.";
        }

        String nowIso = LocalDateTime.now().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME);
        String predId = "PRD-" + district.toUpperCase().replaceAll("[^A-Z0-9]", "") + "-" + effectiveCutoff.toString().replace("-", "");

        AiRiskPredictionDto dto = new AiRiskPredictionDto();
        dto.setId(predId);
        dto.setDistrict(district);
        dto.setRiskScore(compositeScore);
        dto.setRiskLevel(finalLevel);
        dto.setRuleScore(ruleScore);
        dto.setMlScore(mlScore);
        dto.setWeatherScore(weatherScore);
        dto.setPredictionWindow(RiskPredictionModel.PREDICTION_WINDOW);
        dto.setModelVersion(RiskPredictionModel.MODEL_VERSION);
        dto.setModelMode(RiskPredictionModel.MODEL_MODE);
        dto.setDatasetMode(RiskPredictionModel.DATASET_MODE);
        dto.setWeatherDataSource(weather.getWeatherDataSource());
        dto.setTopContributingFactors(mlResult.contributions);
        dto.setRecommendedAction(recommendedAction);
        dto.setDisclaimer("Prototype model — insufficient historical field data for validated epidemiological performance. Decision support only. Deterministic clinical triage remains the authoritative medical standard.");
        dto.setGeneratedAt(nowIso);

        // Optionally persist snapshot for auditability
        try {
            persistSnapshot(dto);
        } catch (Exception ignored) {}

        return dto;
    }

    private void persistSnapshot(AiRiskPredictionDto dto) {
        AiRiskPredictionEntity entity = new AiRiskPredictionEntity();
        entity.setId(dto.getId() + "-" + System.currentTimeMillis() % 10000);
        entity.setDistrict(dto.getDistrict());
        entity.setRiskScore(dto.getRiskScore());
        entity.setRiskLevel(dto.getRiskLevel());
        entity.setRuleScore(dto.getRuleScore());
        entity.setMlScore(dto.getMlScore());
        entity.setWeatherScore(dto.getWeatherScore());
        entity.setPredictionWindow(dto.getPredictionWindow());
        entity.setModelVersion(dto.getModelVersion());
        entity.setModelMode(dto.getModelMode());
        entity.setDatasetMode(dto.getDatasetMode());
        entity.setWeatherDataSource(dto.getWeatherDataSource());

        String factorsSummary = dto.getTopContributingFactors().stream()
                .map(f -> f.getFeature() + " (" + f.getPercentageImpact() + ")")
                .collect(Collectors.joining("; "));
        if (factorsSummary.length() > 1900) {
            factorsSummary = factorsSummary.substring(0, 1900);
        }
        entity.setTopContributingFactors(factorsSummary);
        entity.setCreatedAt(LocalDateTime.now());
        predictionRepository.save(entity);
    }
}
