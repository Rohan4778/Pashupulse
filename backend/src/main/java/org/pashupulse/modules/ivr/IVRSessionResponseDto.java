package org.pashupulse.modules.ivr;

import java.util.List;

public class IVRSessionResponseDto {

    private String sessionId;
    private String callId;
    private String callerPhone;
    private String language;
    private String currentState;
    private String promptText;
    private List<String> allowedInputs;
    private String selectedAnimalId;
    private String selectedAnimalName;
    private List<String> selectedSymptoms;
    private String caseNumber;
    private Integer riskScore;
    private String priority;
    private String assignedDoctor;
    private String suspectedCondition;
    private boolean callEnded;
    private String status; // IN_PROGRESS, SYNCED, ALREADY_EXISTS, FAILED
    private String message;

    public IVRSessionResponseDto() {}

    public String getSessionId() { return sessionId; }
    public void setSessionId(String sessionId) { this.sessionId = sessionId; }

    public String getCallId() { return callId; }
    public void setCallId(String callId) { this.callId = callId; }

    public String getCallerPhone() { return callerPhone; }
    public void setCallerPhone(String callerPhone) { this.callerPhone = callerPhone; }

    public String getLanguage() { return language; }
    public void setLanguage(String language) { this.language = language; }

    public String getCurrentState() { return currentState; }
    public void setCurrentState(String currentState) { this.currentState = currentState; }

    public String getPromptText() { return promptText; }
    public void setPromptText(String promptText) { this.promptText = promptText; }

    public List<String> getAllowedInputs() { return allowedInputs; }
    public void setAllowedInputs(List<String> allowedInputs) { this.allowedInputs = allowedInputs; }

    public String getSelectedAnimalId() { return selectedAnimalId; }
    public void setSelectedAnimalId(String selectedAnimalId) { this.selectedAnimalId = selectedAnimalId; }

    public String getSelectedAnimalName() { return selectedAnimalName; }
    public void setSelectedAnimalName(String selectedAnimalName) { this.selectedAnimalName = selectedAnimalName; }

    public List<String> getSelectedSymptoms() { return selectedSymptoms; }
    public void setSelectedSymptoms(List<String> selectedSymptoms) { this.selectedSymptoms = selectedSymptoms; }

    public String getCaseNumber() { return caseNumber; }
    public void setCaseNumber(String caseNumber) { this.caseNumber = caseNumber; }

    public Integer getRiskScore() { return riskScore; }
    public void setRiskScore(Integer riskScore) { this.riskScore = riskScore; }

    public String getPriority() { return priority; }
    public void setPriority(String priority) { this.priority = priority; }

    public String getAssignedDoctor() { return assignedDoctor; }
    public void setAssignedDoctor(String assignedDoctor) { this.assignedDoctor = assignedDoctor; }

    public String getSuspectedCondition() { return suspectedCondition; }
    public void setSuspectedCondition(String suspectedCondition) { this.suspectedCondition = suspectedCondition; }

    public boolean isCallEnded() { return callEnded; }
    public void setCallEnded(boolean callEnded) { this.callEnded = callEnded; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
}

