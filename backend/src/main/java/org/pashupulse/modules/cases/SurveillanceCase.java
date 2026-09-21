package org.pashupulse.modules.cases;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "surveillance_cases")
public class SurveillanceCase {

    @Id
    private String id; // e.g. "CAS-1055"

    @Column(name = "case_number", nullable = false, unique = true)
    private String caseNumber;

    @Column(name = "animal_id", nullable = false)
    private String animalId;

    @Column(name = "animal_name", nullable = false)
    private String animalName;

    @Column(name = "animal_type", nullable = false)
    private String animalType;

    @Column(nullable = false)
    private String breed;

    @Column(nullable = false)
    private String age;

    @Column(name = "tag_id")
    private String tagId;

    @Column(name = "farmer_name", nullable = false)
    private String farmerName;

    @Column(name = "farmer_mobile", nullable = false)
    private String farmerMobile;

    @Column(nullable = false)
    private String village;

    @Column(nullable = false)
    private String district;

    @Column(name = "symptoms_text", nullable = false)
    private String symptoms;

    @Column(nullable = false, length = 1000)
    private String description;

    @Column(name = "photo_url")
    private String photoUrl;

    @Column(name = "report_date", nullable = false)
    private LocalDate reportDate = LocalDate.now();

    @Column(nullable = false)
    private String status = "pending"; // pending, under_review, resolved, escalated

    @Column(nullable = false)
    private String priority = "routine"; // routine, urgent, critical

    @Column(name = "assigned_doctor", nullable = false)
    private String assignedDoctor = "Dr. Sunita Deshmukh";

    @Column(name = "clinical_notes", length = 1000)
    private String clinicalNotes;

    @Column(name = "risk_score")
    private Integer riskScore = 50;

    @Column(name = "suspected_condition")
    private String suspectedCondition;

    @Column(name = "ai_provider", length = 32)
    private String aiProvider;

    @Column(name = "ai_model", length = 64)
    private String aiModel;

    @Column(name = "assessment_source", length = 32)
    private String assessmentSource;

    public SurveillanceCase() {}

    public String getAiProvider() { return aiProvider; }
    public void setAiProvider(String aiProvider) { this.aiProvider = aiProvider; }

    public String getAiModel() { return aiModel; }
    public void setAiModel(String aiModel) { this.aiModel = aiModel; }

    public String getAssessmentSource() { return assessmentSource; }
    public void setAssessmentSource(String assessmentSource) { this.assessmentSource = assessmentSource; }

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

    public String getBreed() { return breed; }
    public void setBreed(String breed) { this.breed = breed; }

    public String getAge() { return age; }
    public void setAge(String age) { this.age = age; }

    public String getTagId() { return tagId; }
    public void setTagId(String tagId) { this.tagId = tagId; }

    public String getFarmerName() { return farmerName; }
    public void setFarmerName(String farmerName) { this.farmerName = farmerName; }

    public String getFarmerMobile() { return farmerMobile; }
    public void setFarmerMobile(String farmerMobile) { this.farmerMobile = farmerMobile; }

    public String getVillage() { return village; }
    public void setVillage(String village) { this.village = village; }

    public String getDistrict() { return district; }
    public void setDistrict(String district) { this.district = district; }

    public String getSymptoms() { return symptoms; }
    public void setSymptoms(String symptoms) { this.symptoms = symptoms; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getPhotoUrl() { return photoUrl; }
    public void setPhotoUrl(String photoUrl) { this.photoUrl = photoUrl; }

    public LocalDate getReportDate() { return reportDate; }
    public void setReportDate(LocalDate reportDate) { this.reportDate = reportDate; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getPriority() { return priority; }
    public void setPriority(String priority) { this.priority = priority; }

    public String getAssignedDoctor() { return assignedDoctor; }
    public void setAssignedDoctor(String assignedDoctor) { this.assignedDoctor = assignedDoctor; }

    public String getClinicalNotes() { return clinicalNotes; }
    public void setClinicalNotes(String clinicalNotes) { this.clinicalNotes = clinicalNotes; }

    public Integer getRiskScore() { return riskScore; }
    public void setRiskScore(Integer riskScore) { this.riskScore = riskScore; }

    public String getSuspectedCondition() { return suspectedCondition; }
    public void setSuspectedCondition(String suspectedCondition) { this.suspectedCondition = suspectedCondition; }

    @Column(name = "latitude")
    private Double latitude;

    @Column(name = "longitude")
    private Double longitude;

    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }

    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }

    // Frontend SharedCase compatibility aliases
    public String getSpecies() { return animalType; }
    public String getAssignedVetName() { return assignedDoctor; }
    public String getResolutionNotes() { return clinicalNotes; }
}


