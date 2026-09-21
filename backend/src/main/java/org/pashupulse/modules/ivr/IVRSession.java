package org.pashupulse.modules.ivr;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

/**
 * Model representing an active or completed IVR call session.
 */
public class IVRSession {

    private String sessionId;
    private String callId;
    private String callerPhone;
    private UUID farmerId;
    private String farmerName;
    private String language; // mr, hi, en
    private IVRState currentState;
    private List<AnimalOption> availableAnimals = new ArrayList<>();
    private String selectedAnimalId;
    private String selectedAnimalName;
    private List<String> selectedSymptoms = new ArrayList<>();
    private boolean isEmergency = false;
    private String createdCaseNumber;
    private Integer riskScore;
    private String priority;
    private String assignedDoctor;
    private String suspectedCondition;
    private String lastPromptText;
    private List<String> allowedInputs = new ArrayList<>();
    private String errorMessage;
    private Instant createdAt = Instant.now();
    private Instant updatedAt = Instant.now();

    public static class AnimalOption {
        private int index;
        private String animalId;
        private String name;
        private String type;
        private String tagId;

        public AnimalOption() {}

        public AnimalOption(int index, String animalId, String name, String type, String tagId) {
            this.index = index;
            this.animalId = animalId;
            this.name = name;
            this.type = type;
            this.tagId = tagId;
        }

        public int getIndex() { return index; }
        public void setIndex(int index) { this.index = index; }
        public String getAnimalId() { return animalId; }
        public void setAnimalId(String animalId) { this.animalId = animalId; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getType() { return type; }
        public void setType(String type) { this.type = type; }
        public String getTagId() { return tagId; }
        public void setTagId(String tagId) { this.tagId = tagId; }
    }

    public IVRSession() {
        this.currentState = IVRState.START;
        this.language = "mr"; // Default Marathi for regional context
    }

    // Getters and Setters
    public String getSessionId() { return sessionId; }
    public void setSessionId(String sessionId) { this.sessionId = sessionId; }

    public String getCallId() { return callId; }
    public void setCallId(String callId) { this.callId = callId; }

    public String getCallerPhone() { return callerPhone; }
    public void setCallerPhone(String callerPhone) { this.callerPhone = callerPhone; }

    public UUID getFarmerId() { return farmerId; }
    public void setFarmerId(UUID farmerId) { this.farmerId = farmerId; }

    public String getFarmerName() { return farmerName; }
    public void setFarmerName(String farmerName) { this.farmerName = farmerName; }

    public String getLanguage() { return language; }
    public void setLanguage(String language) { this.language = language; }

    public IVRState getCurrentState() { return currentState; }
    public void setCurrentState(IVRState currentState) {
        this.currentState = currentState;
        this.updatedAt = Instant.now();
    }

    public List<AnimalOption> getAvailableAnimals() { return availableAnimals; }
    public void setAvailableAnimals(List<AnimalOption> availableAnimals) { this.availableAnimals = availableAnimals; }

    public String getSelectedAnimalId() { return selectedAnimalId; }
    public void setSelectedAnimalId(String selectedAnimalId) { this.selectedAnimalId = selectedAnimalId; }

    public String getSelectedAnimalName() { return selectedAnimalName; }
    public void setSelectedAnimalName(String selectedAnimalName) { this.selectedAnimalName = selectedAnimalName; }

    public List<String> getSelectedSymptoms() { return selectedSymptoms; }
    public void setSelectedSymptoms(List<String> selectedSymptoms) { this.selectedSymptoms = selectedSymptoms; }

    public boolean isEmergency() { return isEmergency; }
    public void setEmergency(boolean emergency) { isEmergency = emergency; }

    public String getCreatedCaseNumber() { return createdCaseNumber; }
    public void setCreatedCaseNumber(String createdCaseNumber) { this.createdCaseNumber = createdCaseNumber; }

    public Integer getRiskScore() { return riskScore; }
    public void setRiskScore(Integer riskScore) { this.riskScore = riskScore; }

    public String getPriority() { return priority; }
    public void setPriority(String priority) { this.priority = priority; }

    public String getAssignedDoctor() { return assignedDoctor; }
    public void setAssignedDoctor(String assignedDoctor) { this.assignedDoctor = assignedDoctor; }

    public String getSuspectedCondition() { return suspectedCondition; }
    public void setSuspectedCondition(String suspectedCondition) { this.suspectedCondition = suspectedCondition; }

    public String getLastPromptText() { return lastPromptText; }
    public void setLastPromptText(String lastPromptText) { this.lastPromptText = lastPromptText; }

    public List<String> getAllowedInputs() { return allowedInputs; }
    public void setAllowedInputs(List<String> allowedInputs) { this.allowedInputs = allowedInputs; }

    public String getErrorMessage() { return errorMessage; }
    public void setErrorMessage(String errorMessage) { this.errorMessage = errorMessage; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }

    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}

