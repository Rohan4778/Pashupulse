package org.pashupulse.modules.risk.ai;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "ai_risk_predictions")
public class AiRiskPredictionEntity {

    @Id
    private String id;

    @Column(nullable = false)
    private String district;

    @Column(name = "risk_score", nullable = false)
    private Integer riskScore;

    @Column(name = "risk_level", nullable = false)
    private String riskLevel;

    @Column(name = "rule_score", nullable = false)
    private Integer ruleScore;

    @Column(name = "ml_score", nullable = false)
    private Integer mlScore;

    @Column(name = "weather_score", nullable = false)
    private Integer weatherScore;

    @Column(name = "prediction_window", nullable = false)
    private String predictionWindow;

    @Column(name = "model_version", nullable = false)
    private String modelVersion;

    @Column(name = "model_mode", nullable = false)
    private String modelMode;

    @Column(name = "dataset_mode", nullable = false)
    private String datasetMode;

    @Column(name = "top_contributing_factors", length = 2000)
    private String topContributingFactors;

    @Column(name = "weather_data_source", nullable = false)
    private String weatherDataSource;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public AiRiskPredictionEntity() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getDistrict() { return district; }
    public void setDistrict(String district) { this.district = district; }

    public Integer getRiskScore() { return riskScore; }
    public void setRiskScore(Integer riskScore) { this.riskScore = riskScore; }

    public String getRiskLevel() { return riskLevel; }
    public void setRiskLevel(String riskLevel) { this.riskLevel = riskLevel; }

    public Integer getRuleScore() { return ruleScore; }
    public void setRuleScore(Integer ruleScore) { this.ruleScore = ruleScore; }

    public Integer getMlScore() { return mlScore; }
    public void setMlScore(Integer mlScore) { this.mlScore = mlScore; }

    public Integer getWeatherScore() { return weatherScore; }
    public void setWeatherScore(Integer weatherScore) { this.weatherScore = weatherScore; }

    public String getPredictionWindow() { return predictionWindow; }
    public void setPredictionWindow(String predictionWindow) { this.predictionWindow = predictionWindow; }

    public String getModelVersion() { return modelVersion; }
    public void setModelVersion(String modelVersion) { this.modelVersion = modelVersion; }

    public String getModelMode() { return modelMode; }
    public void setModelMode(String modelMode) { this.modelMode = modelMode; }

    public String getDatasetMode() { return datasetMode; }
    public void setDatasetMode(String datasetMode) { this.datasetMode = datasetMode; }

    public String getTopContributingFactors() { return topContributingFactors; }
    public void setTopContributingFactors(String topContributingFactors) { this.topContributingFactors = topContributingFactors; }

    public String getWeatherDataSource() { return weatherDataSource; }
    public void setWeatherDataSource(String weatherDataSource) { this.weatherDataSource = weatherDataSource; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}

