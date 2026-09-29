package org.pashupulse.modules.ai.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.util.ArrayList;
import java.util.List;

@JsonIgnoreProperties(ignoreUnknown = true)
public class StructuredSymptomAssessment {

    private List<PossibleConditionDto> possibleConditions = new ArrayList<>();
    private String overallAssessment;
    private String confidence; // High, Moderate, Low
    private String reasoning;
    private List<String> recommendedChecks = new ArrayList<>();
    private List<String> biosecurityActions = new ArrayList<>();
    private String urgency; // critical, urgent, routine
    private boolean veterinaryReviewRequired = true;
    private String language = "en";
    private String disclaimer = "AI-assisted veterinary syndromic assessment. Final diagnosis and treatment decisions require veterinary evaluation.";

    // Metadata
    private String aiProvider; // GEMINI or DETERMINISTIC_FALLBACK
    private String aiModel; // e.g. gemini-3.5-flash-lite
    private String assessmentSource; // AI_GEMINI or DETERMINISTIC_FALLBACK or OFFLINE_DETERMINISTIC
    private long latencyMs;
    private long totalLatencyMs;
    private int attemptCount = 1;
    private int retryCount = 0;
    private String rawResponseJson;

    public StructuredSymptomAssessment() {}

    public List<PossibleConditionDto> getPossibleConditions() {
        return possibleConditions;
    }

    public void setPossibleConditions(List<PossibleConditionDto> possibleConditions) {
        this.possibleConditions = possibleConditions != null ? possibleConditions : new ArrayList<>();
    }

    public String getOverallAssessment() {
        return overallAssessment;
    }

    public void setOverallAssessment(String overallAssessment) {
        this.overallAssessment = overallAssessment;
    }

    public String getConfidence() {
        return confidence;
    }

    public void setConfidence(String confidence) {
        this.confidence = confidence;
    }

    public String getReasoning() {
        return reasoning;
    }

    public void setReasoning(String reasoning) {
        this.reasoning = reasoning;
    }

    public List<String> getRecommendedChecks() {
        return recommendedChecks;
    }

    public void setRecommendedChecks(List<String> recommendedChecks) {
        this.recommendedChecks = recommendedChecks != null ? recommendedChecks : new ArrayList<>();
    }

    public List<String> getBiosecurityActions() {
        return biosecurityActions;
    }

    public void setBiosecurityActions(List<String> biosecurityActions) {
        this.biosecurityActions = biosecurityActions != null ? biosecurityActions : new ArrayList<>();
    }

    public String getUrgency() {
        return urgency;
    }

    public void setUrgency(String urgency) {
        this.urgency = urgency;
    }

    public boolean isVeterinaryReviewRequired() {
        return veterinaryReviewRequired;
    }

    public void setVeterinaryReviewRequired(boolean veterinaryReviewRequired) {
        this.veterinaryReviewRequired = veterinaryReviewRequired;
    }

    public String getLanguage() {
        return language;
    }

    public void setLanguage(String language) {
        this.language = language;
    }

    public String getDisclaimer() {
        return disclaimer;
    }

    public void setDisclaimer(String disclaimer) {
        this.disclaimer = disclaimer;
    }

    public String getAiProvider() {
        return aiProvider;
    }

    public void setAiProvider(String aiProvider) {
        this.aiProvider = aiProvider;
    }

    public String getAiModel() {
        return aiModel;
    }

    public void setAiModel(String aiModel) {
        this.aiModel = aiModel;
    }

    public String getAssessmentSource() {
        return assessmentSource;
    }

    public void setAssessmentSource(String assessmentSource) {
        this.assessmentSource = assessmentSource;
    }

    public long getLatencyMs() {
        return latencyMs;
    }

    public void setLatencyMs(long latencyMs) {
        this.latencyMs = latencyMs;
    }

    public long getTotalLatencyMs() {
        return totalLatencyMs;
    }

    public void setTotalLatencyMs(long totalLatencyMs) {
        this.totalLatencyMs = totalLatencyMs;
    }

    public int getAttemptCount() {
        return attemptCount;
    }

    public void setAttemptCount(int attemptCount) {
        this.attemptCount = attemptCount;
    }

    public int getRetryCount() {
        return retryCount;
    }

    public void setRetryCount(int retryCount) {
        this.retryCount = retryCount;
    }

    public String getRawResponseJson() {
        return rawResponseJson;
    }

    public void setRawResponseJson(String rawResponseJson) {
        this.rawResponseJson = rawResponseJson;
    }
}

