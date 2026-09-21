package org.pashupulse.modules.ai.gemini;

public class GeminiApiException extends RuntimeException {

    private final int statusCode;
    private final boolean timeout;

    public GeminiApiException(String message, int statusCode) {
        super(message);
        this.statusCode = statusCode;
        this.timeout = false;
    }

    public GeminiApiException(String message, Throwable cause, boolean timeout) {
        super(message, cause);
        this.statusCode = timeout ? 408 : 500;
        this.timeout = timeout;
    }

    public int getStatusCode() {
        return statusCode;
    }

    public boolean isTimeout() {
        return timeout;
    }
}

