package org.pashupulse.modules.triage;

public class SuspectedConditionDto {

    private String condition;
    private String likelihood; // High, Moderate, Low
    private String reason;

    public SuspectedConditionDto() {}

    public SuspectedConditionDto(String condition, String likelihood, String reason) {
        this.condition = condition;
        this.likelihood = likelihood;
        this.reason = reason;
    }

    public String getCondition() { return condition; }
    public void setCondition(String condition) { this.condition = condition; }

    public String getLikelihood() { return likelihood; }
    public void setLikelihood(String likelihood) { this.likelihood = likelihood; }

    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
}

