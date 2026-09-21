package org.pashupulse.modules.advisory.rag;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "rag_advisories")
public class RagAdvisoryEntity {

    @Id
    private String id; // e.g. "RAG-ADV-..."

    @Column(name = "case_id")
    private String caseId;

    @Column(name = "district")
    private String district;

    @Column(name = "role", nullable = false, length = 50)
    private String role; // FARMER, VET, OFFICER

    @Column(name = "language", nullable = false, length = 10)
    private String language; // en, hi, mr

    @Column(name = "title", nullable = false)
    private String title;

    @Column(name = "summary", nullable = false, length = 2000)
    private String summary;

    @Column(name = "content", nullable = false, columnDefinition = "TEXT")
    private String content;

    @Column(name = "immediate_actions", columnDefinition = "TEXT")
    private String immediateActions; // JSON array or formatted lines

    @Column(name = "prevention_actions", columnDefinition = "TEXT")
    private String preventionActions; // JSON array or formatted lines

    @Column(name = "escalation_message", columnDefinition = "TEXT")
    private String escalationMessage;

    @Column(name = "risk_level", length = 50)
    private String riskLevel;

    @Column(name = "generation_mode", nullable = false, length = 50)
    private String generationMode; // RAG_GROUNDED

    @Column(name = "provider", nullable = false, length = 100)
    private String provider; // LOCAL_GROUNDED

    @Column(name = "model_version", nullable = false, length = 50)
    private String modelVersion; // pashupulse-rag-v1.0

    @Column(name = "evidence_count", nullable = false)
    private Integer evidenceCount;

    @Column(name = "source_references", columnDefinition = "TEXT")
    private String sourceReferences; // JSON array of citations

    @Column(name = "containment_radius_km")
    private Double containmentRadiusKm;

    @Column(name = "surveillance_radius_km")
    private Double surveillanceRadiusKm;

    @Column(name = "zone_status_notice")
    private String zoneStatusNotice;

    @Column(name = "created_at")
    private Instant createdAt = Instant.now();

    public RagAdvisoryEntity() {}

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

    public String getImmediateActions() { return immediateActions; }
    public void setImmediateActions(String immediateActions) { this.immediateActions = immediateActions; }

    public String getPreventionActions() { return preventionActions; }
    public void setPreventionActions(String preventionActions) { this.preventionActions = preventionActions; }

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

    public String getSourceReferences() { return sourceReferences; }
    public void setSourceReferences(String sourceReferences) { this.sourceReferences = sourceReferences; }

    public Double getContainmentRadiusKm() { return containmentRadiusKm; }
    public void setContainmentRadiusKm(Double containmentRadiusKm) { this.containmentRadiusKm = containmentRadiusKm; }

    public Double getSurveillanceRadiusKm() { return surveillanceRadiusKm; }
    public void setSurveillanceRadiusKm(Double surveillanceRadiusKm) { this.surveillanceRadiusKm = surveillanceRadiusKm; }

    public String getZoneStatusNotice() { return zoneStatusNotice; }
    public void setZoneStatusNotice(String zoneStatusNotice) { this.zoneStatusNotice = zoneStatusNotice; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}

