package org.pashupulse.modules.report;

import org.pashupulse.modules.triage.TriageResultDto;

public class DiseaseReportResponseDto {

    private String reportId;
    private String caseNumber;
    private String status;
    private int riskScore;
    private String riskLevel;
    private String priority;
    private String assignedDoctor;
    private String clientReportId;
    private TriageResultDto aiSuggestion;
    private String assessmentSource;
    private String aiProvider;
    private String aiModel;
    private String confidence;
    private String overallAssessment;
    private String reasoning;
    private String disclaimer;
    private Long aiLatencyMs;

    public DiseaseReportResponseDto() {}

    public String getAssessmentSource() { return assessmentSource; }
    public void setAssessmentSource(String assessmentSource) { this.assessmentSource = assessmentSource; }

    public String getAiProvider() { return aiProvider; }
    public void setAiProvider(String aiProvider) { this.aiProvider = aiProvider; }

    public String getAiModel() { return aiModel; }
    public void setAiModel(String aiModel) { this.aiModel = aiModel; }

    public String getConfidence() { return confidence; }
    public void setConfidence(String confidence) { this.confidence = confidence; }

    public String getOverallAssessment() { return overallAssessment; }
    public void setOverallAssessment(String overallAssessment) { this.overallAssessment = overallAssessment; }

    public String getReasoning() { return reasoning; }
    public void setReasoning(String reasoning) { this.reasoning = reasoning; }

    public String getDisclaimer() { return disclaimer; }
    public void setDisclaimer(String disclaimer) { this.disclaimer = disclaimer; }

    public String getClientReportId() { return clientReportId; }
    public void setClientReportId(String clientReportId) { this.clientReportId = clientReportId; }

    public String getReportId() { return reportId; }
    public void setReportId(String reportId) { this.reportId = reportId; }

    public String getCaseNumber() { return caseNumber; }
    public void setCaseNumber(String caseNumber) { this.caseNumber = caseNumber; }

    public String getCaseId() { return caseNumber; }
    public void setCaseId(String caseId) { this.caseNumber = caseId; }


    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public int getRiskScore() { return riskScore; }
    public void setRiskScore(int riskScore) { this.riskScore = riskScore; }

    public String getRiskLevel() { return riskLevel; }
    public void setRiskLevel(String riskLevel) { this.riskLevel = riskLevel; }

    public String getPriority() { return priority; }
    public void setPriority(String priority) { this.priority = priority; }

    public String getAssignedDoctor() { return assignedDoctor; }
    public void setAssignedDoctor(String assignedDoctor) { this.assignedDoctor = assignedDoctor; }

    public TriageResultDto getAiSuggestion() { return aiSuggestion; }
    public void setAiSuggestion(TriageResultDto aiSuggestion) { this.aiSuggestion = aiSuggestion; }

    public Long getAiLatencyMs() { return aiLatencyMs; }
    public void setAiLatencyMs(Long aiLatencyMs) { this.aiLatencyMs = aiLatencyMs; }
}

