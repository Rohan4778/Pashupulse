package org.pashupulse.modules.sync;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import java.util.List;

public class SyncDiseaseReportRequest {

    @NotBlank(message = "clientReportId is required")
    private String clientReportId;

    @NotBlank(message = "Animal ID is required")
    private String animalId;

    @NotEmpty(message = "At least one symptom must be selected")
    private List<String> symptoms;

    @NotBlank(message = "Description is required")
    private String description;

    private String voiceNoteDuration;
    private String photoUrl;
    private Double latitude;
    private Double longitude;

    public SyncDiseaseReportRequest() {}

    public String getClientReportId() { return clientReportId; }
    public void setClientReportId(String clientReportId) { this.clientReportId = clientReportId; }

    public String getAnimalId() { return animalId; }
    public void setAnimalId(String animalId) { this.animalId = animalId; }

    public List<String> getSymptoms() { return symptoms; }
    public void setSymptoms(List<String> symptoms) { this.symptoms = symptoms; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getVoiceNoteDuration() { return voiceNoteDuration; }
    public void setVoiceNoteDuration(String voiceNoteDuration) { this.voiceNoteDuration = voiceNoteDuration; }

    public String getPhotoUrl() { return photoUrl; }
    public void setPhotoUrl(String photoUrl) { this.photoUrl = photoUrl; }

    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }

    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }
}

