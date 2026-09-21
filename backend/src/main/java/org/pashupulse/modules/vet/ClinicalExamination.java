package org.pashupulse.modules.vet;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "clinical_examinations")
public class ClinicalExamination {

    @Id
    private String id; // e.g. "EXM-401"

    @Column(name = "case_id", nullable = false)
    private String caseId;

    @Column(name = "animal_id", nullable = false)
    private String animalId;

    @Column(name = "animal_name", nullable = false)
    private String animalName;

    @Column(name = "examination_date", nullable = false)
    private LocalDate date = LocalDate.now();

    @Column(nullable = false)
    private String temperature; // e.g. "103.4 °F"

    @Column(nullable = false)
    private String weight; // e.g. "340 kg"

    @Column(name = "respiratory_condition", nullable = false)
    private String respiratoryCondition;

    @Column(name = "mucous_membrane", nullable = false)
    private String mucousMembrane;

    @Column(name = "rumen_motility")
    private String rumenMotility;

    @Column(name = "physical_observations", nullable = false, length = 1000)
    private String physicalObservations;

    @Column(name = "clinical_diagnosis", nullable = false, length = 500)
    private String clinicalDiagnosis;

    @Column(name = "vet_name", nullable = false)
    private String vetName;

    public ClinicalExamination() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getCaseId() { return caseId; }
    public void setCaseId(String caseId) { this.caseId = caseId; }

    public String getAnimalId() { return animalId; }
    public void setAnimalId(String animalId) { this.animalId = animalId; }

    public String getAnimalName() { return animalName; }
    public void setAnimalName(String animalName) { this.animalName = animalName; }

    public LocalDate getDate() { return date; }
    public void setDate(LocalDate date) { this.date = date; }

    public String getTemperature() { return temperature; }
    public void setTemperature(String temperature) { this.temperature = temperature; }

    public String getWeight() { return weight; }
    public void setWeight(String weight) { this.weight = weight; }

    public String getRespiratoryCondition() { return respiratoryCondition; }
    public void setRespiratoryCondition(String respiratoryCondition) { this.respiratoryCondition = respiratoryCondition; }

    public String getMucousMembrane() { return mucousMembrane; }
    public void setMucousMembrane(String mucousMembrane) { this.mucousMembrane = mucousMembrane; }

    public String getRumenMotility() { return rumenMotility; }
    public void setRumenMotility(String rumenMotility) { this.rumenMotility = rumenMotility; }

    public String getPhysicalObservations() { return physicalObservations; }
    public void setPhysicalObservations(String physicalObservations) { this.physicalObservations = physicalObservations; }

    public String getClinicalDiagnosis() { return clinicalDiagnosis; }
    public void setClinicalDiagnosis(String clinicalDiagnosis) { this.clinicalDiagnosis = clinicalDiagnosis; }

    public String getVetName() { return vetName; }
    public void setVetName(String vetName) { this.vetName = vetName; }

    // Frontend compatibility aliases
    public String getTentativeDiagnosis() { return clinicalDiagnosis; }
    public void setTentativeDiagnosis(String tentativeDiagnosis) {
        if (tentativeDiagnosis != null && !tentativeDiagnosis.isBlank()) {
            this.clinicalDiagnosis = tentativeDiagnosis;
        }
    }

    public String getNotes() { return physicalObservations; }
    public void setNotes(String notes) {
        if (notes != null && !notes.isBlank()) {
            this.physicalObservations = notes;
        }
    }

    public void setGeneralCondition(String generalCondition) {
        if (this.physicalObservations == null || this.physicalObservations.isBlank()) {
            this.physicalObservations = generalCondition;
        }
    }
}


