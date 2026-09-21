package org.pashupulse.modules.exotel;

import jakarta.persistence.*;
import java.time.Instant;

/**
 * Persistent record of an Exotel Passthru call event.
 * Provides authoritative persistence across application restarts
 * backed by a unique constraint on the idempotency key.
 */
@Entity
@Table(name = "exotel_sessions", indexes = {
        @Index(name = "idx_exotel_idempotency_key", columnList = "idempotency_key", unique = true),
        @Index(name = "idx_exotel_call_sid", columnList = "call_sid")
})
public class ExotelCallSession {

    @Id
    private String id;

    @Column(name = "idempotency_key", nullable = false, unique = true, length = 128)
    private String idempotencyKey;

    @Column(name = "call_sid", nullable = false, length = 64)
    private String callSid;

    @Column(name = "caller_phone", nullable = false, length = 32)
    private String callerPhone;

    @Column(name = "call_to", length = 32)
    private String callTo;

    @Column(name = "direction", length = 32)
    private String direction;

    @Column(name = "digits", length = 16)
    private String digits;

    @Column(name = "custom_field", length = 255)
    private String customField;

    @Column(name = "action", length = 64)
    private String action;

    @Column(name = "pashupulse_session_id", length = 64)
    private String pashupulseSessionId;

    @Column(name = "status", nullable = false, length = 32)
    private String status;

    @Column(name = "response_payload", length = 1000)
    private String responsePayload;

    @Column(name = "stage", length = 32)
    private String stage;

    @Column(name = "case_number", length = 64)
    private String caseNumber;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    public ExotelCallSession() {}

    public ExotelCallSession(String id, String idempotencyKey, String callSid, String callerPhone, String digits) {
        this.id = id;
        this.idempotencyKey = idempotencyKey;
        this.callSid = callSid;
        this.callerPhone = callerPhone;
        this.digits = digits;
        this.status = "INITIALIZED";
        this.createdAt = Instant.now();
        this.updatedAt = Instant.now();
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getIdempotencyKey() { return idempotencyKey; }
    public void setIdempotencyKey(String idempotencyKey) { this.idempotencyKey = idempotencyKey; }

    public String getCallSid() { return callSid; }
    public void setCallSid(String callSid) { this.callSid = callSid; }

    public String getCallerPhone() { return callerPhone; }
    public void setCallerPhone(String callerPhone) { this.callerPhone = callerPhone; }

    public String getCallTo() { return callTo; }
    public void setCallTo(String callTo) { this.callTo = callTo; }

    public String getDirection() { return direction; }
    public void setDirection(String direction) { this.direction = direction; }

    public String getDigits() { return digits; }
    public void setDigits(String digits) { this.digits = digits; }

    public String getCustomField() { return customField; }
    public void setCustomField(String customField) { this.customField = customField; }

    public String getAction() { return action; }
    public void setAction(String action) { this.action = action; }

    public String getPashupulseSessionId() { return pashupulseSessionId; }
    public void setPashupulseSessionId(String pashupulseSessionId) { this.pashupulseSessionId = pashupulseSessionId; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getResponsePayload() { return responsePayload; }
    public void setResponsePayload(String responsePayload) { this.responsePayload = responsePayload; }

    public String getStage() { return stage; }
    public void setStage(String stage) { this.stage = stage; }

    public String getCaseNumber() { return caseNumber; }
    public void setCaseNumber(String caseNumber) { this.caseNumber = caseNumber; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }

    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}

