package org.pashupulse.modules.advisory.rag;

import java.util.List;

public class AdvisoryContext {
    private String caseId;
    private String animalId;
    private String species;
    private List<String> symptoms;
    private String description;
    private String suspectedCondition;
    private String triagePriority; // routine, urgent, critical
    private Integer riskScore; // 0 - 100
    private String district;
    private String village;
    private Integer biosecurityDeficit;
    private Integer weatherStress;
    private String targetRole; // FARMER, VET, OFFICER
    private String language; // en, hi, mr
    private String callerMobile; // For tenant / ownership verification
    private Double containmentRadiusKm;
    private Double surveillanceRadiusKm;

    public AdvisoryContext() {}

    public Double getContainmentRadiusKm() { return containmentRadiusKm; }
    public void setContainmentRadiusKm(Double containmentRadiusKm) { this.containmentRadiusKm = containmentRadiusKm; }

    public Double getSurveillanceRadiusKm() { return surveillanceRadiusKm; }
    public void setSurveillanceRadiusKm(Double surveillanceRadiusKm) { this.surveillanceRadiusKm = surveillanceRadiusKm; }

    public String getCaseId() { return caseId; }
    public void setCaseId(String caseId) { this.caseId = caseId; }

    public String getAnimalId() { return animalId; }
    public void setAnimalId(String animalId) { this.animalId = animalId; }

    public String getSpecies() { return species; }
    public void setSpecies(String species) { this.species = species; }

    public List<String> getSymptoms() { return symptoms; }
    public void setSymptoms(List<String> symptoms) { this.symptoms = symptoms; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getSuspectedCondition() { return suspectedCondition; }
    public void setSuspectedCondition(String suspectedCondition) { this.suspectedCondition = suspectedCondition; }

    public String getTriagePriority() { return triagePriority; }
    public void setTriagePriority(String triagePriority) { this.triagePriority = triagePriority; }

    public Integer getRiskScore() { return riskScore; }
    public void setRiskScore(Integer riskScore) { this.riskScore = riskScore; }

    public String getDistrict() { return district; }
    public void setDistrict(String district) { this.district = district; }

    public String getVillage() { return village; }
    public void setVillage(String village) { this.village = village; }

    public Integer getBiosecurityDeficit() { return biosecurityDeficit; }
    public void setBiosecurityDeficit(Integer biosecurityDeficit) { this.biosecurityDeficit = biosecurityDeficit; }

    public Integer getWeatherStress() { return weatherStress; }
    public void setWeatherStress(Integer weatherStress) { this.weatherStress = weatherStress; }

    public String getTargetRole() { return targetRole; }
    public void setTargetRole(String targetRole) { this.targetRole = targetRole; }

    public String getLanguage() { return language; }
    public void setLanguage(String language) { this.language = language; }

    public String getCallerMobile() { return callerMobile; }
    public void setCallerMobile(String callerMobile) { this.callerMobile = callerMobile; }
}

