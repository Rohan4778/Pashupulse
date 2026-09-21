package org.pashupulse.modules.triage;

import java.util.ArrayList;
import java.util.List;

public class TriageResultDto {

    private int riskScore; // 0 - 100
    private String riskLevel; // LOW, MEDIUM, HIGH, CRITICAL
    private String priority; // routine, urgent, critical
    private List<SuspectedConditionDto> suspectedConditions = new ArrayList<>();
    private List<String> recommendedChecks = new ArrayList<>();
    private List<String> suggestedActions = new ArrayList<>();
    private String zoonoticWarning;
    private String assessmentSource = "DETERMINISTIC_FALLBACK"; // AI_GEMINI or DETERMINISTIC_FALLBACK
    private String aiProvider = "DETERMINISTIC_FALLBACK";
    private String aiModel = "deterministic-rules-v1.0";
    private String confidence = "Moderate";
    private String overallAssessment;
    private String reasoning;
    private boolean veterinaryReviewRequired = true;
    private String disclaimer = "AI-assisted veterinary syndromic assessment. Final diagnosis and treatment decisions require veterinary evaluation.";

    public TriageResultDto() {}

    public String getAssessmentSource() { return assessmentSource; }
    public void setAssessmentSource(String assessmentSource) { this.assessmentSource = assessmentSource; }

    public String getAiProvider() { return aiProvider; }
    public void setAiProvider(String aiProvider) { this.aiProvider = aiProvider; }

    public String getAiModel() { return aiModel; }
    public void setAiModel(String aiModel) { this.aiModel = aiModel; }

    public String getConfidence() { return confidence; }
    public void setConfidence(String confidence) { this.confidence = confidence; }

    public String getOverallAssessment() { return overallAssessment; }
    public void setOverallAssessment(String overallAssessment) { this.overallAssessment = overallAssessment; }

    public String getReasoning() { return reasoning; }
    public void setReasoning(String reasoning) { this.reasoning = reasoning; }

    public boolean isVeterinaryReviewRequired() { return veterinaryReviewRequired; }
    public void setVeterinaryReviewRequired(boolean veterinaryReviewRequired) { this.veterinaryReviewRequired = veterinaryReviewRequired; }

    public String getDisclaimer() { return disclaimer; }
    public void setDisclaimer(String disclaimer) { this.disclaimer = disclaimer; }

    public int getRiskScore() { return riskScore; }
    public void setRiskScore(int riskScore) { this.riskScore = riskScore; }

    public String getRiskLevel() { return riskLevel; }
    public void setRiskLevel(String riskLevel) { this.riskLevel = riskLevel; }

    public String getPriority() { return priority; }
    public void setPriority(String priority) { this.priority = priority; }

    public List<SuspectedConditionDto> getSuspectedConditions() { return suspectedConditions; }
    public void setSuspectedConditions(List<SuspectedConditionDto> suspectedConditions) { this.suspectedConditions = suspectedConditions; }

    public List<String> getRecommendedChecks() { return recommendedChecks; }
    public void setRecommendedChecks(List<String> recommendedChecks) { this.recommendedChecks = recommendedChecks; }

    public List<String> getSuggestedActions() { return suggestedActions; }
    public void setSuggestedActions(List<String> suggestedActions) { this.suggestedActions = suggestedActions; }

    public String getZoonoticWarning() { return zoonoticWarning; }
    public void setZoonoticWarning(String zoonoticWarning) { this.zoonoticWarning = zoonoticWarning; }
}

