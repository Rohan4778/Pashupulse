package org.pashupulse.modules.advisory.rag;

import java.time.Instant;
import java.util.List;

public class GeneratedAdvisoryDto {
    private String id;
    private String caseId;
    private String district;
    private String role; // FARMER, VET, OFFICER
    private String language; // en, hi, mr
    private String title;
    private String summary;
    private String content;
    private List<String> immediateActions;
    private List<String> preventionActions;
    private String escalationMessage;
    private String riskLevel; // CRITICAL, HIGH, MEDIUM, LOW
    private String generationMode; // RAG_GROUNDED
    private String provider; // LOCAL_GROUNDED
    private String modelVersion; // pashupulse-rag-v1.0
    private Double containmentRadiusKm;
    private Double surveillanceRadiusKm;
    private String zoneStatusNotice;
    private Integer evidenceCount;
    private List<SourceReferenceDto> sources;
    private String disclaimer;
    private Instant createdAt = Instant.now();

    public GeneratedAdvisoryDto() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getCaseId() { return caseId; }
    public void setCaseId(String caseId) { this.caseId = caseId; }

    public String getDistrict() { return district; }
    public void setDistrict(String district) { this.district = district; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public String getLanguage() { return language; }
    public void setLanguage(String language) { this.language = language; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getSummary() { return summary; }
    public void setSummary(String summary) { this.summary = summary; }

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }

    public List<String> getImmediateActions() { return immediateActions; }
    public void setImmediateActions(List<String> immediateActions) { this.immediateActions = immediateActions; }

    public List<String> getPreventionActions() { return preventionActions; }
    public void setPreventionActions(List<String> preventionActions) { this.preventionActions = preventionActions; }

    public String getEscalationMessage() { return escalationMessage; }
    public void setEscalationMessage(String escalationMessage) { this.escalationMessage = escalationMessage; }

    public String getRiskLevel() { return riskLevel; }
    public void setRiskLevel(String riskLevel) { this.riskLevel = riskLevel; }

    public String getGenerationMode() { return generationMode; }
    public void setGenerationMode(String generationMode) { this.generationMode = generationMode; }

    public String getProvider() { return provider; }
    public void setProvider(String provider) { this.provider = provider; }

    public String getModelVersion() { return modelVersion; }
    public void setModelVersion(String modelVersion) { this.modelVersion = modelVersion; }

    public Integer getEvidenceCount() { return evidenceCount; }
    public void setEvidenceCount(Integer evidenceCount) { this.evidenceCount = evidenceCount; }

    public List<SourceReferenceDto> getSources() { return sources; }
    public void setSources(List<SourceReferenceDto> sources) { this.sources = sources; }

    public String getDisclaimer() { return disclaimer; }
    public void setDisclaimer(String disclaimer) { this.disclaimer = disclaimer; }

    public Double getContainmentRadiusKm() { return containmentRadiusKm; }
    public void setContainmentRadiusKm(Double containmentRadiusKm) { this.containmentRadiusKm = containmentRadiusKm; }

    public Double getSurveillanceRadiusKm() { return surveillanceRadiusKm; }
    public void setSurveillanceRadiusKm(Double surveillanceRadiusKm) { this.surveillanceRadiusKm = surveillanceRadiusKm; }

    public String getZoneStatusNotice() { return zoneStatusNotice; }
    public void setZoneStatusNotice(String zoneStatusNotice) { this.zoneStatusNotice = zoneStatusNotice; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}

