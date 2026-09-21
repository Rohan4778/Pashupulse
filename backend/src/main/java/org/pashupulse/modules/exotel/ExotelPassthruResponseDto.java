package org.pashupulse.modules.exotel;

/**
 * Diagnostic response DTO returned by the Exotel Passthru adapter.
 * Exotel Passthru evaluates HTTP 200/4xx status codes for branch routing;
 * this JSON body provides structured diagnostics and internal traceability.
 */
public class ExotelPassthruResponseDto {

    private String status; // SUCCESS, ALREADY_EXISTS, ERROR, CANCELLED
    private String callSid;
    private String externalCallId;
    private String stage; // menu, animal, symptom, confirm
    private String normalizedDigits;
    private String action; // REPORT_DISEASE, CHECK_STATUS, SELECT_ANIMAL, SELECT_SYMPTOM, CONFIRMED_AND_SUBMITTED, CANCELLED, UNKNOWN
    private String sessionId;
    private String currentState; // ANIMAL_SELECTION, SYMPTOM_SELECTION, CONFIRMATION, COMPLETED, MAIN_MENU, etc.
    private String caseNumber; // When report is submitted
    private String message;
    private String diagnostic;

    public ExotelPassthruResponseDto() {}

    public ExotelPassthruResponseDto(String status, String callSid, String externalCallId,
                                    String normalizedDigits, String action, String sessionId,
                                    String message) {
        this.status = status;
        this.callSid = callSid;
        this.externalCallId = externalCallId;
        this.normalizedDigits = normalizedDigits;
        this.action = action;
        this.sessionId = sessionId;
        this.message = message;
        this.diagnostic = "Exotel Passthru transport processed successfully. HTTP 200 indicates success branch. Note: Dynamic response-based routing is reserved for future SwitchCase configuration.";
    }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getCallSid() { return callSid; }
    public void setCallSid(String callSid) { this.callSid = callSid; }

    public String getExternalCallId() { return externalCallId; }
    public void setExternalCallId(String externalCallId) { this.externalCallId = externalCallId; }

    public String getStage() { return stage; }
    public void setStage(String stage) { this.stage = stage; }

    public String getNormalizedDigits() { return normalizedDigits; }
    public void setNormalizedDigits(String normalizedDigits) { this.normalizedDigits = normalizedDigits; }

    public String getAction() { return action; }
    public void setAction(String action) { this.action = action; }

    public String getSessionId() { return sessionId; }
    public void setSessionId(String sessionId) { this.sessionId = sessionId; }

    public String getCurrentState() { return currentState; }
    public void setCurrentState(String currentState) { this.currentState = currentState; }

    public String getCaseNumber() { return caseNumber; }
    public void setCaseNumber(String caseNumber) { this.caseNumber = caseNumber; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public String getDiagnostic() { return diagnostic; }
    public void setDiagnostic(String diagnostic) { this.diagnostic = diagnostic; }
}
