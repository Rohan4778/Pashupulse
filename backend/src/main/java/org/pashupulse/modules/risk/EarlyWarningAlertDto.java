package org.pashupulse.modules.risk;

public class EarlyWarningAlertDto {
    private String id;
    private String title;
    private String district;
    private String date;
    private String severity; // RED, YELLOW, GREEN
    private String alertType; // High Disease Risk, Low Vaccination Coverage, Increase In Disease Reports
    private String triggerCondition;
    private String metricValue;
    private String affectedSpecies;
    private String pathogen;
    private String recommendation;
    private String actionStatus; // Active, Under Action, Resolved

    public EarlyWarningAlertDto() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDistrict() { return district; }
    public void setDistrict(String district) { this.district = district; }

    public String getDate() { return date; }
    public void setDate(String date) { this.date = date; }

    public String getSeverity() { return severity; }
    public void setSeverity(String severity) { this.severity = severity; }

    public String getAlertType() { return alertType; }
    public void setAlertType(String alertType) { this.alertType = alertType; }

    public String getTriggerCondition() { return triggerCondition; }
    public void setTriggerCondition(String triggerCondition) { this.triggerCondition = triggerCondition; }

    public String getMetricValue() { return metricValue; }
    public void setMetricValue(String metricValue) { this.metricValue = metricValue; }

    public String getAffectedSpecies() { return affectedSpecies; }
    public void setAffectedSpecies(String affectedSpecies) { this.affectedSpecies = affectedSpecies; }

    public String getPathogen() { return pathogen; }
    public void setPathogen(String pathogen) { this.pathogen = pathogen; }

    public String getRecommendation() { return recommendation; }
    public void setRecommendation(String recommendation) { this.recommendation = recommendation; }

    public String getActionStatus() { return actionStatus; }
    public void setActionStatus(String actionStatus) { this.actionStatus = actionStatus; }
}

