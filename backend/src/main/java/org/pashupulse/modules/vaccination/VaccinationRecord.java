package org.pashupulse.modules.vaccination;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "vaccination_records")
public class VaccinationRecord {

    @Id
    private String id; // e.g. "vac_1"

    @Column(name = "animal_id", nullable = false)
    private String animalId;

    @Column(name = "animal_name", nullable = false)
    private String animalName;

    @Column(name = "animal_type", nullable = false)
    private String animalType;

    @Column(name = "vaccine_name", nullable = false)
    private String vaccineName;

    @Column(name = "disease_target", nullable = false)
    private String diseaseTarget; // FMD, LSD, PPR, HS, BQ

    @Column(name = "due_date", nullable = false)
    private LocalDate dueDate;

    @Column(name = "completed_date")
    private LocalDate completedDate;

    @Column(nullable = false)
    private String status = "upcoming"; // upcoming, completed, missed

    @Column(name = "batch_number")
    private String batchNumber;

    @Column(name = "dispensary_name")
    private String dispensaryName;

    @Column(name = "assigned_vet", nullable = false)
    private String assignedVet;

    @Column(nullable = false)
    private String district = "Satara";

    public VaccinationRecord() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getAnimalId() { return animalId; }
    public void setAnimalId(String animalId) { this.animalId = animalId; }

    public String getAnimalName() { return animalName; }
    public void setAnimalName(String animalName) { this.animalName = animalName; }

    public String getAnimalType() { return animalType; }
    public void setAnimalType(String animalType) { this.animalType = animalType; }

    public String getVaccineName() { return vaccineName; }
    public void setVaccineName(String vaccineName) { this.vaccineName = vaccineName; }

    public String getDiseaseTarget() { return diseaseTarget; }
    public void setDiseaseTarget(String diseaseTarget) { this.diseaseTarget = diseaseTarget; }

    public LocalDate getDueDate() { return dueDate; }
    public void setDueDate(LocalDate dueDate) { this.dueDate = dueDate; }

    public LocalDate getCompletedDate() { return completedDate; }
    public void setCompletedDate(LocalDate completedDate) { this.completedDate = completedDate; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getBatchNumber() { return batchNumber; }
    public void setBatchNumber(String batchNumber) { this.batchNumber = batchNumber; }

    public String getDispensaryName() { return dispensaryName; }
    public void setDispensaryName(String dispensaryName) { this.dispensaryName = dispensaryName; }

    public String getAssignedVet() { return assignedVet; }
    public void setAssignedVet(String assignedVet) { this.assignedVet = assignedVet; }

    public String getDistrict() { return district; }
    public void setDistrict(String district) { this.district = district; }
}

