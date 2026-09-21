package org.pashupulse.modules.ai.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@JsonIgnoreProperties(ignoreUnknown = true)
public class PossibleConditionDto {

    private String condition;
    private String likelihood; // High, Moderate, Low
    private String reason;

    public PossibleConditionDto() {}

    public PossibleConditionDto(String condition, String likelihood, String reason) {
        this.condition = condition;
        this.likelihood = likelihood;
        this.reason = reason;
    }

    public String getCondition() {
        return condition;
    }

    public void setCondition(String condition) {
        this.condition = condition;
    }

    public String getLikelihood() {
        return likelihood;
    }

    public void setLikelihood(String likelihood) {
        this.likelihood = likelihood;
    }

    public String getReason() {
        return reason;
    }

    public void setReason(String reason) {
        this.reason = reason;
    }
}

