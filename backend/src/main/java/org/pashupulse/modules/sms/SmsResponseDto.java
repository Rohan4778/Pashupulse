package org.pashupulse.modules.sms;

public class SmsResponseDto {

    private String messageId;
    private String senderPhone;
    private String responseText;
    private String status; // PROCESSED, ALREADY_EXISTS, REJECTED, HELP, ERROR
    private String caseNumber;
    private Integer riskScore;
    private String priority;
    private String assignedDoctor;

    public SmsResponseDto() {}

    public String getMessageId() { return messageId; }
    public void setMessageId(String messageId) { this.messageId = messageId; }

    public String getSenderPhone() { return senderPhone; }
    public void setSenderPhone(String senderPhone) { this.senderPhone = senderPhone; }

    public String getResponseText() { return responseText; }
    public void setResponseText(String responseText) { this.responseText = responseText; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getCaseNumber() { return caseNumber; }
    public void setCaseNumber(String caseNumber) { this.caseNumber = caseNumber; }

    public Integer getRiskScore() { return riskScore; }
    public void setRiskScore(Integer riskScore) { this.riskScore = riskScore; }

    public String getPriority() { return priority; }
    public void setPriority(String priority) { this.priority = priority; }

    public String getAssignedDoctor() { return assignedDoctor; }
    public void setAssignedDoctor(String assignedDoctor) { this.assignedDoctor = assignedDoctor; }
}

