package org.pashupulse.modules.risk.ai;

import java.util.List;

public class AiRiskPredictionDto {
    private String id;
    private String district;
    private int riskScore; // Composite 0 - 100
    private String riskLevel; // HIGH, MEDIUM, LOW
    private int ruleScore; // 0 - 100
    private int mlScore; // 0 - 100
    private int weatherScore; // 0 - 100
    private String predictionWindow; // "Next 7–14 Days"
    private String modelVersion;
    private String modelMode; // "PROTOTYPE"
    private String datasetMode; // "LIMITED_REAL_DATA"
    private String weatherDataSource; // "LIVE" or "FALLBACK"
    private List<RiskFactorContribution> topContributingFactors;
    private String recommendedAction;
    private String disclaimer;
    private String generatedAt;

    public AiRiskPredictionDto() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getDistrict() { return district; }
    public void setDistrict(String district) { this.district = district; }

    public int getRiskScore() { return riskScore; }
    public void setRiskScore(int riskScore) { this.riskScore = riskScore; }

    public String getRiskLevel() { return riskLevel; }
    public void setRiskLevel(String riskLevel) { this.riskLevel = riskLevel; }

    public int getRuleScore() { return ruleScore; }
    public void setRuleScore(int ruleScore) { this.ruleScore = ruleScore; }

    public int getMlScore() { return mlScore; }
    public void setMlScore(int mlScore) { this.mlScore = mlScore; }

    public int getWeatherScore() { return weatherScore; }
    public void setWeatherScore(int weatherScore) { this.weatherScore = weatherScore; }

    public String getPredictionWindow() { return predictionWindow; }
    public void setPredictionWindow(String predictionWindow) { this.predictionWindow = predictionWindow; }

    public String getModelVersion() { return modelVersion; }
    public void setModelVersion(String modelVersion) { this.modelVersion = modelVersion; }

    public String getModelMode() { return modelMode; }
    public void setModelMode(String modelMode) { this.modelMode = modelMode; }

    public String getDatasetMode() { return datasetMode; }
    public void setDatasetMode(String datasetMode) { this.datasetMode = datasetMode; }

    public String getWeatherDataSource() { return weatherDataSource; }
    public void setWeatherDataSource(String weatherDataSource) { this.weatherDataSource = weatherDataSource; }

    public List<RiskFactorContribution> getTopContributingFactors() { return topContributingFactors; }
    public void setTopContributingFactors(List<RiskFactorContribution> topContributingFactors) { this.topContributingFactors = topContributingFactors; }

    public String getRecommendedAction() { return recommendedAction; }
    public void setRecommendedAction(String recommendedAction) { this.recommendedAction = recommendedAction; }

    public String getDisclaimer() { return disclaimer; }
    public void setDisclaimer(String disclaimer) { this.disclaimer = disclaimer; }

    public String getGeneratedAt() { return generatedAt; }
    public void setGeneratedAt(String generatedAt) { this.generatedAt = generatedAt; }
}

