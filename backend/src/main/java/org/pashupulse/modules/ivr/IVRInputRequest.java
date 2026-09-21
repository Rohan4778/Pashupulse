package org.pashupulse.modules.ivr;

import jakarta.validation.constraints.NotBlank;

public class IVRInputRequest {

    @NotBlank(message = "sessionId is required")
    private String sessionId;

    @NotBlank(message = "input is required")
    private String input;

    public IVRInputRequest() {}

    public IVRInputRequest(String sessionId, String input) {
        this.sessionId = sessionId;
        this.input = input;
    }

    public String getSessionId() { return sessionId; }
    public void setSessionId(String sessionId) { this.sessionId = sessionId; }

    public String getInput() { return input; }
    public void setInput(String input) { this.input = input; }
}

