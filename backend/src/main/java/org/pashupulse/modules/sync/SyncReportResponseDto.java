package org.pashupulse.modules.sync;

import org.pashupulse.modules.triage.TriageResultDto;

public class SyncReportResponseDto {

    private String status; // SYNCED, ALREADY_EXISTS, REJECTED
    private String clientReportId;
    private String reportId;
    private String caseNumber;
    private String caseId;
    private String animalId;
    private int riskScore;
    private String riskLevel;
    private String priority;
    private String assignedDoctor;
    private String suspectedCondition;
    private String message;
    private TriageResultDto triageDetails;

    public SyncReportResponseDto() {}

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getClientReportId() { return clientReportId; }
    public void setClientReportId(String clientReportId) { this.clientReportId = clientReportId; }

    public String getReportId() { return reportId; }
    public void setReportId(String reportId) { this.reportId = reportId; }

    public String getCaseNumber() { return caseNumber; }
    public void setCaseNumber(String caseNumber) { this.caseNumber = caseNumber; }

    public String getCaseId() { return caseId; }
    public void setCaseId(String caseId) { this.caseId = caseId; }

    public String getAnimalId() { return animalId; }
    public void setAnimalId(String animalId) { this.animalId = animalId; }

    public int getRiskScore() { return riskScore; }
    public void setRiskScore(int riskScore) { this.riskScore = riskScore; }

    public String getRiskLevel() { return riskLevel; }
    public void setRiskLevel(String riskLevel) { this.riskLevel = riskLevel; }

    public String getPriority() { return priority; }
    public void setPriority(String priority) { this.priority = priority; }

    public String getAssignedDoctor() { return assignedDoctor; }
    public void setAssignedDoctor(String assignedDoctor) { this.assignedDoctor = assignedDoctor; }

    public String getSuspectedCondition() { return suspectedCondition; }
    public void setSuspectedCondition(String suspectedCondition) { this.suspectedCondition = suspectedCondition; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public TriageResultDto getTriageDetails() { return triageDetails; }
    public void setTriageDetails(TriageResultDto triageDetails) { this.triageDetails = triageDetails; }
}

