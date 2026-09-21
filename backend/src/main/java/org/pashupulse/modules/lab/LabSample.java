package org.pashupulse.modules.lab;

import jakarta.persistence.*;

@Entity
@Table(name = "lab_samples")
public class LabSample {

    @Id
    private String id; // e.g. "SMP-0001"

    @Column(name = "case_id", nullable = false)
    private String caseId;

    @Column(name = "animal_id", nullable = false)
    private String animalId;

    @Column(name = "animal_name", nullable = false)
    private String animalName;

    @Column(name = "sample_type", nullable = false)
    private String sampleType; // blood, serum, nasal_swab, oral_swab, tissue, milk, fecal, skin_scraping

    @Column(name = "collection_date", nullable = false)
    private String collectionDate;

    @Column(name = "collected_by", nullable = false)
    private String collectedBy;

    @Column(name = "storage_temp", nullable = false)
    private String storageTemp; // e.g. "4°C (Cold Chain)"

    @Column(name = "destination_lab", nullable = false)
    private String destinationLab;

    @Column(nullable = false)
    private String status = "collected"; // collected, in_transit, analyzing, completed

    @Column(length = 1000)
    private String notes;

    @Column(name = "qr_code_url")
    private String qrCodeUrl;

    public LabSample() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getCaseId() { return caseId; }
    public void setCaseId(String caseId) { this.caseId = caseId; }

    public String getAnimalId() { return animalId; }
    public void setAnimalId(String animalId) { this.animalId = animalId; }

    public String getAnimalName() { return animalName; }
    public void setAnimalName(String animalName) { this.animalName = animalName; }

    public String getSampleType() { return sampleType; }
    public void setSampleType(String sampleType) { this.sampleType = sampleType; }

    public String getCollectionDate() { return collectionDate; }
    public void setCollectionDate(String collectionDate) { this.collectionDate = collectionDate; }

    public String getCollectedBy() { return collectedBy; }
    public void setCollectedBy(String collectedBy) { this.collectedBy = collectedBy; }

    public String getStorageTemp() { return storageTemp; }
    public void setStorageTemp(String storageTemp) { this.storageTemp = storageTemp; }

    public String getDestinationLab() { return destinationLab; }
    public void setDestinationLab(String destinationLab) { this.destinationLab = destinationLab; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public String getQrCodeUrl() { return qrCodeUrl; }
    public void setQrCodeUrl(String qrCodeUrl) { this.qrCodeUrl = qrCodeUrl; }
}

