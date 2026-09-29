package org.pashupulse.modules.risk.ai;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

@Component
public class RiskPredictionModel {

    public static final String MODEL_VERSION = "pashu-risk-v1.0-hybrid";
    public static final String MODEL_MODE = "PROTOTYPE";
    public static final String DATASET_MODE = "LIMITED_REAL_DATA";
    public static final String PREDICTION_WINDOW = "Next 7–14 Days";

    // Configurable feature weights (Log-Odds coefficients for outbreak surge likelihood)
    private final double intercept;
    private final double wCaseVelocity;
    private final double wCriticalRatio;
    private final double wDiseaseConcentration;
    private final double wBiosecurityDeficit;
    private final double wVaccinationVulnerability;
    private final double wSpatialClustering;
    private final double wVectorStress;

    public RiskPredictionModel() {
        this(-2.2, 2.8, 2.2, 1.6, 1.2, 1.8, 1.5, 1.4);
    }

    public RiskPredictionModel(
            @Value("${pashupulse.risk.model.intercept:-2.2}") double intercept,
            @Value("${pashupulse.risk.model.weights.case-velocity:2.8}") double wCaseVelocity,
            @Value("${pashupulse.risk.model.weights.critical-ratio:2.2}") double wCriticalRatio,
            @Value("${pashupulse.risk.model.weights.disease-concentration:1.6}") double wDiseaseConcentration,
            @Value("${pashupulse.risk.model.weights.biosecurity-deficit:1.2}") double wBiosecurityDeficit,
            @Value("${pashupulse.risk.model.weights.vaccination-vulnerability:1.8}") double wVaccinationVulnerability,
            @Value("${pashupulse.risk.model.weights.spatial-clustering:1.5}") double wSpatialClustering,
            @Value("${pashupulse.risk.model.weights.vector-stress:1.4}") double wVectorStress) {
        this.intercept = intercept;
        this.wCaseVelocity = wCaseVelocity;
        this.wCriticalRatio = wCriticalRatio;
        this.wDiseaseConcentration = wDiseaseConcentration;
        this.wBiosecurityDeficit = wBiosecurityDeficit;
        this.wVaccinationVulnerability = wVaccinationVulnerability;
        this.wSpatialClustering = wSpatialClustering;
        this.wVectorStress = wVectorStress;
    }

    public static class ModelInferenceResult {
        public final int mlRiskScore; // 0 - 100
        public final String predictedRiskLevel; // HIGH, MEDIUM, LOW
        public final List<RiskFactorContribution> contributions;

        public ModelInferenceResult(int mlRiskScore, String predictedRiskLevel, List<RiskFactorContribution> contributions) {
            this.mlRiskScore = mlRiskScore;
            this.predictedRiskLevel = predictedRiskLevel;
            this.contributions = contributions;
        }
    }

    public ModelInferenceResult predict(
            int caseCount7d,
            double criticalUrgentRatio,
            double dominantDiseaseVelocity,
            double biosecurityDeficit,
            double vaccinationVulnerability,
            double spatialClusteringIndex,
            double vectorStressIndex) {
        return predict(caseCount7d, criticalUrgentRatio, dominantDiseaseVelocity,
                biosecurityDeficit, vaccinationVulnerability, spatialClusteringIndex, vectorStressIndex,
                null, null);
    }

    public ModelInferenceResult predict(
            int caseCount7d,
            double criticalUrgentRatio,
            double dominantDiseaseVelocity,
            double biosecurityDeficit,
            double vaccinationVulnerability,
            double spatialClusteringIndex,
            double vectorStressIndex,
            String spatialEvidenceValue,
            String spatialEvidenceExplanation) {

        // Normalize features into [0.0, 1.0]
        double normCaseCount = Math.min(1.0, caseCount7d / 12.0);
        double normCritical = Math.max(0.0, Math.min(1.0, criticalUrgentRatio));
        double normDominant = Math.max(0.0, Math.min(1.0, dominantDiseaseVelocity));
        double normBiosecurity = Math.max(0.0, Math.min(1.0, biosecurityDeficit));
        double normVaccination = Math.max(0.0, Math.min(1.0, vaccinationVulnerability));
        double normClustering = Math.max(0.0, Math.min(1.0, spatialClusteringIndex));
        double normVector = Math.max(0.0, Math.min(1.0, vectorStressIndex));

        // Linear log-odds combination
        double logOdds = intercept
                + (wCaseVelocity * normCaseCount)
                + (wCriticalRatio * normCritical)
                + (wDiseaseConcentration * normDominant)
                + (wBiosecurityDeficit * normBiosecurity)
                + (wVaccinationVulnerability * normVaccination)
                + (wSpatialClustering * normClustering)
                + (wVectorStress * normVector);

        // Calibrated Sigmoid probability
        double prob = 1.0 / (1.0 + Math.exp(-logOdds));
        int score = (int) Math.round(prob * 100.0);
        if (caseCount7d > 0 && score < 35) {
            score = 35; // Minimum active baseline for districts with verified symptomatic cases
        }
        score = Math.max(5, Math.min(100, score));

        String level = score >= 70 ? "HIGH" : (score >= 40 ? "MEDIUM" : "LOW");

        // Explainability: Compute proportional contribution of each feature
        List<RiskFactorContribution> factors = new ArrayList<>();
        double totalWeightedPositive =
                (wCaseVelocity * normCaseCount) +
                (wCriticalRatio * normCritical) +
                (wDiseaseConcentration * normDominant) +
                (wBiosecurityDeficit * normBiosecurity) +
                (wVaccinationVulnerability * normVaccination) +
                (wSpatialClustering * normClustering) +
                (wVectorStress * normVector);

        if (totalWeightedPositive > 0.05) {
            if (normCaseCount > 0.05) {
                double pct = Math.round(((wCaseVelocity * normCaseCount) / totalWeightedPositive) * 1000.0) / 10.0;
                factors.add(new RiskFactorContribution(
                        "Recent Case Velocity (7d)",
                        caseCount7d + " active reports",
                        pct >= 20.0 ? "HIGH" : (pct >= 10.0 ? "MEDIUM" : "LOW"),
                        "+" + pct + "%",
                        "High volume of recent symptomatic reports is associated with elevated surveillance risk in this sector."
                ));
            }
            if (normCritical > 0.1) {
                double pct = Math.round(((wCriticalRatio * normCritical) / totalWeightedPositive) * 1000.0) / 10.0;
                factors.add(new RiskFactorContribution(
                        "Critical Severity Concentration",
                        Math.round(criticalUrgentRatio * 100.0) + "% urgent/critical",
                        pct >= 20.0 ? "HIGH" : (pct >= 10.0 ? "MEDIUM" : "LOW"),
                        "+" + pct + "%",
                        "Elevated proportion of urgent and critical cases contributes to the model's risk score and requires veterinary officer review."
                ));
            }
            if (normVaccination > 0.2) {
                double pct = Math.round(((wVaccinationVulnerability * normVaccination) / totalWeightedPositive) * 1000.0) / 10.0;
                factors.add(new RiskFactorContribution(
                        "Vaccination Coverage Gap",
                        Math.round((1.0 - normVaccination) * 100.0) + "% immunized",
                        pct >= 20.0 ? "HIGH" : (pct >= 10.0 ? "MEDIUM" : "LOW"),
                        "+" + pct + "%",
                        "Estimated immunization gap contributes to the surveillance risk score; targeted prophylactic immunization recommended."
                ));
            }
            if (normClustering > 0.1) {
                double pct = Math.round(((wSpatialClustering * normClustering) / totalWeightedPositive) * 1000.0) / 10.0;
                String factorValue = (spatialEvidenceValue != null && !spatialEvidenceValue.isBlank())
                        ? spatialEvidenceValue
                        : "Co-located within 5 km radius";
                String factorExplanation = (spatialEvidenceExplanation != null && !spatialEvidenceExplanation.isBlank())
                        ? spatialEvidenceExplanation
                        : "Spatial clustering of reported cases is associated with elevated local surveillance risk.";
                factors.add(new RiskFactorContribution(
                        "Micro-Spatial Clustering",
                        factorValue,
                        pct >= 20.0 ? "HIGH" : (pct >= 10.0 ? "MEDIUM" : "LOW"),
                        "+" + pct + "%",
                        factorExplanation
                ));
            } else if (caseCount7d > 0 && spatialEvidenceExplanation != null && !spatialEvidenceExplanation.isBlank()) {
                factors.add(new RiskFactorContribution(
                        "Micro-Spatial Clustering",
                        spatialEvidenceValue != null ? spatialEvidenceValue : "Dispersed / Insufficient coordinates",
                        "LOW",
                        "+0.0%",
                        spatialEvidenceExplanation
                ));
            }
            if (normVector > 0.2) {
                double pct = Math.round(((wVectorStress * normVector) / totalWeightedPositive) * 1000.0) / 10.0;
                factors.add(new RiskFactorContribution(
                        "Agro-Climatic Vector Stress",
                        "Vector Index: " + Math.round(vectorStressIndex * 100.0) + "/100",
                        pct >= 20.0 ? "HIGH" : (pct >= 10.0 ? "MEDIUM" : "LOW"),
                        "+" + pct + "%",
                        "Seasonal agro-climatic conditions are associated with favorable arthropod vector activity."
                ));
            }
        }

        if (factors.isEmpty()) {
            factors.add(new RiskFactorContribution(
                    "Baseline Surveillance Index",
                    "Normal incidence",
                    "LOW",
                    "100%",
                    "Current reporting baseline does not show anomalous symptom density in this district."
            ));
        }

        // Sort factors by impact percentage descending
        factors.sort((a, b) -> {
            double p1 = parsePct(a.getPercentageImpact());
            double p2 = parsePct(b.getPercentageImpact());
            return Double.compare(p2, p1);
        });

        return new ModelInferenceResult(score, level, factors);
    }

    private double parsePct(String p) {
        if (p == null) return 0.0;
        try {
            return Double.parseDouble(p.replaceAll("[^0-9.]", ""));
        } catch (Exception e) {
            return 0.0;
        }
    }
}
