package org.pashupulse.modules.ai.audit;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "ai_audit_logs")
public class AiAuditLog {

    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "report_id", length = 50)
    private String reportId;

    @Column(name = "case_id", length = 50)
    private String caseId;

    @Column(name = "provider", nullable = false, length = 32)
    private String provider;

    @Column(name = "model", length = 64)
    private String model;

    @Column(name = "assessment_source", nullable = false, length = 32)
    private String assessmentSource;

    @Column(name = "status", nullable = false, length = 20)
    private String status;

    @Column(name = "timestamp", nullable = false)
    private Instant timestamp = Instant.now();

    @Column(name = "latency_ms")
    private Long latencyMs;

    @Column(name = "input_metadata", columnDefinition = "TEXT")
    private String inputMetadata;

    @Column(name = "raw_response_json", columnDefinition = "TEXT")
    private String rawResponseJson;

    @Column(name = "error_type", length = 100)
    private String errorType;

    @Column(name = "error_message", columnDefinition = "TEXT")
    private String errorMessage;

    public AiAuditLog() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getReportId() { return reportId; }
    public void setReportId(String reportId) { this.reportId = reportId; }

    public String getCaseId() { return caseId; }
    public void setCaseId(String caseId) { this.caseId = caseId; }

    public String getProvider() { return provider; }
    public void setProvider(String provider) { this.provider = provider; }

    public String getModel() { return model; }
    public void setModel(String model) { this.model = model; }

    public String getAssessmentSource() { return assessmentSource; }
    public void setAssessmentSource(String assessmentSource) { this.assessmentSource = assessmentSource; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public Instant getTimestamp() { return timestamp; }
    public void setTimestamp(Instant timestamp) { this.timestamp = timestamp; }

    public Long getLatencyMs() { return latencyMs; }
    public void setLatencyMs(Long latencyMs) { this.latencyMs = latencyMs; }

    public String getInputMetadata() { return inputMetadata; }
    public void setInputMetadata(String inputMetadata) { this.inputMetadata = inputMetadata; }

    public String getRawResponseJson() { return rawResponseJson; }
    public void setRawResponseJson(String rawResponseJson) { this.rawResponseJson = rawResponseJson; }

    public String getErrorType() { return errorType; }
    public void setErrorType(String errorType) { this.errorType = errorType; }

    public String getErrorMessage() { return errorMessage; }
    public void setErrorMessage(String errorMessage) { this.errorMessage = errorMessage; }
}

