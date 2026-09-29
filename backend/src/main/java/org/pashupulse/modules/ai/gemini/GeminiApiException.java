package org.pashupulse.modules.ai.gemini;

public class GeminiApiException extends RuntimeException {

    public enum ErrorCategory {
        TRANSIENT,
        NON_TRANSIENT
    }

    private final int statusCode;
    private final boolean timeout;
    private final ErrorCategory errorCategory;

    public GeminiApiException(String message, int statusCode) {
        this(message, statusCode, classify(statusCode, statusCode == 408 || statusCode == 504));
    }

    public GeminiApiException(String message, int statusCode, ErrorCategory errorCategory) {
        super(message);
        this.statusCode = statusCode;
        this.timeout = (statusCode == 408 || statusCode == 504);
        this.errorCategory = errorCategory != null ? errorCategory : classify(statusCode, this.timeout);
    }

    public GeminiApiException(String message, Throwable cause, boolean timeout) {
        super(message, cause);
        this.statusCode = timeout ? 408 : 500;
        this.timeout = timeout;
        this.errorCategory = timeout ? ErrorCategory.TRANSIENT : classify(500, false);
    }

    public GeminiApiException(String message, Throwable cause, int statusCode, ErrorCategory errorCategory) {
        super(message, cause);
        this.statusCode = statusCode;
        this.timeout = (statusCode == 408 || statusCode == 504);
        this.errorCategory = errorCategory != null ? errorCategory : classify(statusCode, this.timeout);
    }

    public static ErrorCategory classify(int statusCode, boolean timeout) {
        if (timeout) {
            return ErrorCategory.TRANSIENT;
        }
        if (statusCode == 429) {
            return ErrorCategory.TRANSIENT;
        }
        if (statusCode >= 500 && statusCode <= 599) {
            return ErrorCategory.TRANSIENT;
        }
        return ErrorCategory.NON_TRANSIENT;
    }

    public int getStatusCode() {
        return statusCode;
    }

    public boolean isTimeout() {
        return timeout;
    }

    public ErrorCategory getErrorCategory() {
        return errorCategory;
    }

    public boolean isTransient() {
        return errorCategory == ErrorCategory.TRANSIENT;
    }
}

