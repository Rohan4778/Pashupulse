package org.pashupulse.modules.report;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "disease_reports")
public class DiseaseReport {

    @Id
    private String id;

    @Column(name = "case_number", nullable = false, unique = true)
    private String caseNumber;

    @Column(name = "animal_id", nullable = false)
    private String animalId;

    @Column(name = "animal_name", nullable = false)
    private String animalName;

    @Column(name = "animal_type", nullable = false)
    private String animalType;

    @Column(name = "symptoms_text", nullable = false)
    private String symptoms; // Comma separated

    @Column(nullable = false, length = 1000)
    private String description;

    @Column(name = "photo_url", length = 500)
    private String photoUrl;

    @Column(name = "voice_note_duration")
    private String voiceNoteDuration;

    @Column(name = "report_date", nullable = false)
    private LocalDate reportDate = LocalDate.now();

    @Column(nullable = false)
    private String status = "pending"; // pending, under_review, resolved

    @Column(name = "assigned_vet_name")
    private String assignedVetName;

    @Column(name = "assigned_vet_mobile")
    private String assignedVetMobile;

    @Column(name = "vet_notes")
    private String vetNotes;

    @Column
    private Double latitude;

    @Column
    private Double longitude;

    @Column(name = "farmer_id")
    private java.util.UUID farmerId;

    @Column(name = "client_report_id", unique = true, length = 64)
    private String clientReportId;

    @Column(name = "ai_provider", length = 32)
    private String aiProvider;

    @Column(name = "ai_model", length = 64)
    private String aiModel;

    @Column(name = "assessment_source", length = 32)
    private String assessmentSource;

    @Column(name = "overall_assessment", columnDefinition = "TEXT")
    private String overallAssessment;

    @Column(name = "confidence", length = 30)
    private String confidence;

    @Column(name = "possible_conditions_json", columnDefinition = "TEXT")
    private String possibleConditionsJson;

    @Column(name = "recommended_checks_json", columnDefinition = "TEXT")
    private String recommendedChecksJson;

    @Column(name = "biosecurity_actions_json", columnDefinition = "TEXT")
    private String biosecurityActionsJson;

    @Column(name = "risk_score")
    private Integer riskScore;

    @Column(name = "priority", length = 20)
    private String priority;

    @Column(name = "ai_latency_ms")
    private Long aiLatencyMs;

    public DiseaseReport() {}

    public String getAiProvider() { return aiProvider; }
    public void setAiProvider(String aiProvider) { this.aiProvider = aiProvider; }

    public String getAiModel() { return aiModel; }
    public void setAiModel(String aiModel) { this.aiModel = aiModel; }

    public String getAssessmentSource() { return assessmentSource; }
    public void setAssessmentSource(String assessmentSource) { this.assessmentSource = assessmentSource; }

    public java.util.UUID getFarmerId() { return farmerId; }
    public void setFarmerId(java.util.UUID farmerId) { this.farmerId = farmerId; }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getCaseNumber() { return caseNumber; }
    public void setCaseNumber(String caseNumber) { this.caseNumber = caseNumber; }

    public String getAnimalId() { return animalId; }
    public void setAnimalId(String animalId) { this.animalId = animalId; }

    public String getAnimalName() { return animalName; }
    public void setAnimalName(String animalName) { this.animalName = animalName; }

    public String getAnimalType() { return animalType; }
    public void setAnimalType(String animalType) { this.animalType = animalType; }

    public String getSymptoms() { return symptoms; }
    public void setSymptoms(String symptoms) { this.symptoms = symptoms; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getPhotoUrl() { return photoUrl; }
    public void setPhotoUrl(String photoUrl) { this.photoUrl = photoUrl; }

    public String getVoiceNoteDuration() { return voiceNoteDuration; }
    public void setVoiceNoteDuration(String voiceNoteDuration) { this.voiceNoteDuration = voiceNoteDuration; }

    public LocalDate getReportDate() { return reportDate; }
    public void setReportDate(LocalDate reportDate) { this.reportDate = reportDate; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getAssignedVetName() { return assignedVetName; }
    public void setAssignedVetName(String assignedVetName) { this.assignedVetName = assignedVetName; }

    public String getAssignedVetMobile() { return assignedVetMobile; }
    public void setAssignedVetMobile(String assignedVetMobile) { this.assignedVetMobile = assignedVetMobile; }

    public String getVetNotes() { return vetNotes; }
    public void setVetNotes(String vetNotes) { this.vetNotes = vetNotes; }

    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }

    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }

    public String getClientReportId() { return clientReportId; }
    public void setClientReportId(String clientReportId) { this.clientReportId = clientReportId; }

    public String getOverallAssessment() { return overallAssessment; }
    public void setOverallAssessment(String overallAssessment) { this.overallAssessment = overallAssessment; }

    public String getConfidence() { return confidence; }
    public void setConfidence(String confidence) { this.confidence = confidence; }

    public String getPossibleConditionsJson() { return possibleConditionsJson; }
    public void setPossibleConditionsJson(String possibleConditionsJson) { this.possibleConditionsJson = possibleConditionsJson; }

    public String getRecommendedChecksJson() { return recommendedChecksJson; }
    public void setRecommendedChecksJson(String recommendedChecksJson) { this.recommendedChecksJson = recommendedChecksJson; }

    public String getBiosecurityActionsJson() { return biosecurityActionsJson; }
    public void setBiosecurityActionsJson(String biosecurityActionsJson) { this.biosecurityActionsJson = biosecurityActionsJson; }

    public Integer getRiskScore() { return riskScore; }
    public void setRiskScore(Integer riskScore) { this.riskScore = riskScore; }

    public String getPriority() { return priority; }
    public void setPriority(String priority) { this.priority = priority; }

    public Long getAiLatencyMs() { return aiLatencyMs; }
    public void setAiLatencyMs(Long aiLatencyMs) { this.aiLatencyMs = aiLatencyMs; }
}

