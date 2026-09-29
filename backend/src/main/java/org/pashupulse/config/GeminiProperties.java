package org.pashupulse.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Configuration
@ConfigurationProperties(prefix = "gemini")
public class GeminiProperties {

    /**
     * Google Gemini API Key. Must be supplied strictly via environment variable GEMINI_API_KEY.
     * Never hardcode or expose to frontend.
     */
    private String apiKey = "";

    /**
     * Base URL for Google Generative Language API.
     */
    private String baseUrl = "https://generativelanguage.googleapis.com/v1beta";

    /**
     * Currently supported official Gemini model.
     * Default: gemini-3.5-flash-lite (overridable via GEMINI_MODEL env or property).
     */
    private String model = "gemini-3.5-flash-lite";

    /**
     * Read/response timeout in milliseconds for external API calls (default: 20000ms = 20s).
     */
    private int timeoutMs = 20000;

    /**
     * Connection timeout in milliseconds for external API calls (default: 5000ms = 5s).
     */
    private int connectTimeoutMs = 5000;

    /**
     * Maximum retry attempts on transient network failures before falling back.
     * Default: 2 (1 initial + 2 retries = 3 total attempts).
     */
    private int maxRetries = 2;

    /**
     * Initial retry delay in milliseconds for exponential backoff (default: 500ms).
     */
    private int retryDelayMs = 500;

    /**
     * Maximum backoff delay in milliseconds (default: 3000ms = 3s).
     */
    private int maxRetryDelayMs = 3000;

    /**
     * Master toggle for Gemini AI integration. If false, falls back to deterministic engine.
     */
    private boolean enabled = true;

    public GeminiProperties() {
        // Automatically check environment variables if not bound by Spring Boot
        String envKey = System.getenv("GEMINI_API_KEY");
        if (envKey != null && !envKey.trim().isBlank()) {
            this.apiKey = envKey.trim();
        }
        String envModel = System.getenv("GEMINI_MODEL");
        if (envModel != null && !envModel.trim().isBlank()) {
            this.model = envModel.trim();
        }
        String envTimeout = System.getenv("GEMINI_TIMEOUT_MS");
        if (envTimeout != null && !envTimeout.trim().isBlank()) {
            try {
                this.timeoutMs = Integer.parseInt(envTimeout.trim());
            } catch (NumberFormatException ignored) {}
        }
        String envConnectTimeout = System.getenv("GEMINI_CONNECT_TIMEOUT_MS");
        if (envConnectTimeout != null && !envConnectTimeout.trim().isBlank()) {
            try {
                this.connectTimeoutMs = Integer.parseInt(envConnectTimeout.trim());
            } catch (NumberFormatException ignored) {}
        }
        String envMaxRetries = System.getenv("GEMINI_MAX_RETRIES");
        if (envMaxRetries != null && !envMaxRetries.trim().isBlank()) {
            try {
                this.maxRetries = Integer.parseInt(envMaxRetries.trim());
            } catch (NumberFormatException ignored) {}
        }
        String envRetryDelay = System.getenv("GEMINI_RETRY_DELAY_MS");
        if (envRetryDelay != null && !envRetryDelay.trim().isBlank()) {
            try {
                this.retryDelayMs = Integer.parseInt(envRetryDelay.trim());
            } catch (NumberFormatException ignored) {}
        }
        String envMaxRetryDelay = System.getenv("GEMINI_MAX_RETRY_DELAY_MS");
        if (envMaxRetryDelay != null && !envMaxRetryDelay.trim().isBlank()) {
            try {
                this.maxRetryDelayMs = Integer.parseInt(envMaxRetryDelay.trim());
            } catch (NumberFormatException ignored) {}
        }
    }

    public boolean isConfigured() {
        return enabled && apiKey != null && !apiKey.trim().isBlank();
    }

    public String getApiKey() {
        return apiKey;
    }

    public void setApiKey(String apiKey) {
        this.apiKey = apiKey != null ? apiKey.trim() : "";
    }

    public String getBaseUrl() {
        return baseUrl;
    }

    public void setBaseUrl(String baseUrl) {
        this.baseUrl = baseUrl;
    }

    public String getModel() {
        return model;
    }

    public void setModel(String model) {
        if (model != null && !model.trim().isBlank()) {
            this.model = model.trim();
        }
    }

    public int getTimeoutMs() {
        return timeoutMs;
    }

    public void setTimeoutMs(int timeoutMs) {
        this.timeoutMs = timeoutMs;
    }

    public int getConnectTimeoutMs() {
        return connectTimeoutMs;
    }

    public void setConnectTimeoutMs(int connectTimeoutMs) {
        this.connectTimeoutMs = connectTimeoutMs;
    }

    public int getMaxRetries() {
        return maxRetries;
    }

    public void setMaxRetries(int maxRetries) {
        this.maxRetries = maxRetries;
    }

    public int getRetryDelayMs() {
        return retryDelayMs;
    }

    public void setRetryDelayMs(int retryDelayMs) {
        this.retryDelayMs = retryDelayMs;
    }

    public int getMaxRetryDelayMs() {
        return maxRetryDelayMs;
    }

    public void setMaxRetryDelayMs(int maxRetryDelayMs) {
        this.maxRetryDelayMs = maxRetryDelayMs;
    }

    public boolean isEnabled() {
        return enabled;
    }

    public void setEnabled(boolean enabled) {
        this.enabled = enabled;
    }
}

