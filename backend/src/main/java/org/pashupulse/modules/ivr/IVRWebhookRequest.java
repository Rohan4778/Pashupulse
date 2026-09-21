package org.pashupulse.modules.ivr;

/**
 * Provider-neutral webhook payload representing an incoming IVR event
 * from local mock or external telecom gateways.
 */
public class IVRWebhookRequest {

    private String provider = "LOCAL_MOCK";
    private String callId;
    private String callerPhone;
    private String event; // START, DTMF_INPUT, CONFIRM, HANGUP
    private String input; // "1", "2", etc.
    private String sessionId;

    public IVRWebhookRequest() {}

    public IVRWebhookRequest(String provider, String callId, String callerPhone, String event, String input) {
        this.provider = provider;
        this.callId = callId;
        this.callerPhone = callerPhone;
        this.event = event;
        this.input = input;
    }

    public String getProvider() { return provider; }
    public void setProvider(String provider) { this.provider = provider; }

    public String getCallId() { return callId; }
    public void setCallId(String callId) { this.callId = callId; }

    public String getCallerPhone() { return callerPhone; }
    public void setCallerPhone(String callerPhone) { this.callerPhone = callerPhone; }

    public String getEvent() { return event; }
    public void setEvent(String event) { this.event = event; }

    public String getInput() { return input; }
    public void setInput(String input) { this.input = input; }

    public String getSessionId() { return sessionId; }
    public void setSessionId(String sessionId) { this.sessionId = sessionId; }
}

