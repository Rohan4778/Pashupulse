package org.pashupulse.modules.risk.ai;

public class RiskFactorContribution {
    private String feature;
    private String value;
    private String impact; // HIGH, MEDIUM, LOW
    private String percentageImpact;
    private String explanation;

    public RiskFactorContribution() {}

    public RiskFactorContribution(String feature, String value, String impact, String percentageImpact, String explanation) {
        this.feature = feature;
        this.value = value;
        this.impact = impact;
        this.percentageImpact = percentageImpact;
        this.explanation = explanation;
    }

    public String getFeature() { return feature; }
    public void setFeature(String feature) { this.feature = feature; }

    public String getValue() { return value; }
    public void setValue(String value) { this.value = value; }

    public String getImpact() { return impact; }
    public void setImpact(String impact) { this.impact = impact; }

    public String getPercentageImpact() { return percentageImpact; }
    public void setPercentageImpact(String percentageImpact) { this.percentageImpact = percentageImpact; }

    public String getExplanation() { return explanation; }
    public void setExplanation(String explanation) { this.explanation = explanation; }
}

