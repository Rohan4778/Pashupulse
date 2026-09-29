package org.pashupulse.modules.ai.gemini;

import org.pashupulse.config.GeminiProperties;
import org.pashupulse.modules.ai.gemini.dto.GeminiRequestDto;
import org.pashupulse.modules.ai.gemini.dto.GeminiResponseDto;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

@Component
public class GeminiClient {

    private static final Logger log = LoggerFactory.getLogger(GeminiClient.class);

    @FunctionalInterface
    public interface Sleeper {
        void sleep(long millis) throws InterruptedException;
    }

    private final GeminiProperties geminiProperties;
    private final RestClient restClient;
    private Sleeper sleeper = Thread::sleep;

    @org.springframework.beans.factory.annotation.Autowired
    public GeminiClient(GeminiProperties geminiProperties) {
        this.geminiProperties = geminiProperties;

        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(geminiProperties.getConnectTimeoutMs());
        factory.setReadTimeout(geminiProperties.getTimeoutMs());

        this.restClient = RestClient.builder()
                .requestFactory(factory)
                .build();
    }

    // Constructor for testing with MockRestServiceServer
    public GeminiClient(GeminiProperties geminiProperties, RestClient restClient) {
        this.geminiProperties = geminiProperties;
        this.restClient = restClient;
    }

    // Constructor for testing with custom Sleeper
    public GeminiClient(GeminiProperties geminiProperties, RestClient restClient, Sleeper sleeper) {
        this.geminiProperties = geminiProperties;
        this.restClient = restClient;
        this.sleeper = sleeper != null ? sleeper : Thread::sleep;
    }

    public void setSleeper(Sleeper sleeper) {
        this.sleeper = sleeper != null ? sleeper : Thread::sleep;
    }

    public static long calculateBackoffDelay(int attempt, long initialDelayMs, long maxDelayMs) {
        if (initialDelayMs <= 0) return 0;
        long multiplier = 1L << Math.min(attempt, 30);
        long delay = initialDelayMs * multiplier;
        return Math.min(delay, maxDelayMs);
    }

    private void trySleep(long millis) {
        if (millis <= 0) return;
        try {
            sleeper.sleep(millis);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new GeminiApiException("Gemini retry backoff interrupted", e, 500, GeminiApiException.ErrorCategory.NON_TRANSIENT);
        }
    }

    public GeminiResponseDto generateContent(GeminiRequestDto request) {
        if (!geminiProperties.isConfigured()) {
            throw new GeminiApiException("Gemini API is not configured or is disabled. Falling back to local engine.", 503, GeminiApiException.ErrorCategory.NON_TRANSIENT);
        }

        String model = geminiProperties.getModel();
        String endpoint = String.format("%s/models/%s:generateContent",
                geminiProperties.getBaseUrl(), model);

        int maxRetries = Math.max(0, geminiProperties.getMaxRetries());
        int maxAttempts = 1 + maxRetries;
        long retryDelayMs = geminiProperties.getRetryDelayMs();
        long maxRetryDelayMs = geminiProperties.getMaxRetryDelayMs();

        long overallStartMs = System.currentTimeMillis();
        GeminiApiException lastException = null;

        for (int attempt = 0; attempt < maxAttempts; attempt++) {
            long attemptStartMs = System.currentTimeMillis();
            try {
                GeminiResponseDto response = restClient.post()
                        .uri(endpoint)
                        .header("x-goog-api-key", geminiProperties.getApiKey())
                        .contentType(MediaType.APPLICATION_JSON)
                        .accept(MediaType.APPLICATION_JSON)
                        .body(request)
                        .retrieve()
                        .body(GeminiResponseDto.class);

                if (response == null) {
                    throw new GeminiApiException("Gemini returned an empty response body", 502, GeminiApiException.ErrorCategory.TRANSIENT);
                }

                long attemptElapsed = System.currentTimeMillis() - attemptStartMs;
                long totalElapsed = System.currentTimeMillis() - overallStartMs;

                response.setAttemptCount(attempt + 1);
                response.setRetryCount(attempt);
                response.setLastAttemptLatencyMs(attemptElapsed);
                response.setTotalLatencyMs(totalElapsed);

                log.info("[GeminiClient] Generated content successfully using model={} in {}ms (attempt {}/{})",
                        model, attemptElapsed, attempt + 1, maxAttempts);
                return response;

            } catch (RestClientResponseException ex) {
                long attemptElapsed = System.currentTimeMillis() - attemptStartMs;
                int status = ex.getStatusCode().value();
                GeminiApiException.ErrorCategory category = GeminiApiException.classify(status, status == 408 || status == 504);
                String body = ex.getResponseBodyAsString();
                String detail = (body != null && !body.isBlank()) ? (ex.getStatusText() + " - " + body) : ex.getStatusText();
                lastException = new GeminiApiException("Gemini API returned HTTP " + status + ": " + detail, ex, status, category);

                log.warn("[GeminiClient] External API error (HTTP {}) using model={} on attempt {}/{} after {}ms: {}",
                        status, model, attempt + 1, maxAttempts, attemptElapsed, ex.getStatusText());

                if (attempt < maxAttempts - 1 && lastException.isTransient()) {
                    long delay = calculateBackoffDelay(attempt, retryDelayMs, maxRetryDelayMs);
                    log.info("[GeminiClient] Transient HTTP {} encountered. Retrying in {}ms (attempt {}/{})...",
                            status, delay, attempt + 1, maxAttempts);
                    trySleep(delay);
                    continue;
                }
                throw lastException;

            } catch (ResourceAccessException ex) {
                long attemptElapsed = System.currentTimeMillis() - attemptStartMs;
                lastException = new GeminiApiException("Gemini API request timed out or connection failed after " + attemptElapsed + "ms: " + ex.getMessage(), ex, true);

                log.warn("[GeminiClient] Network/Timeout error using model={} on attempt {}/{} after {}ms: {}",
                        model, attempt + 1, maxAttempts, attemptElapsed, ex.getMessage());

                if (attempt < maxAttempts - 1 && lastException.isTransient()) {
                    long delay = calculateBackoffDelay(attempt, retryDelayMs, maxRetryDelayMs);
                    log.info("[GeminiClient] Transient timeout/connection error encountered. Retrying in {}ms (attempt {}/{})...",
                            delay, attempt + 1, maxAttempts);
                    trySleep(delay);
                    continue;
                }
                throw lastException;

            } catch (GeminiApiException ex) {
                lastException = ex;
                if (attempt < maxAttempts - 1 && ex.isTransient()) {
                    long delay = calculateBackoffDelay(attempt, retryDelayMs, maxRetryDelayMs);
                    trySleep(delay);
                    continue;
                }
                throw ex;

            } catch (Exception ex) {
                long attemptElapsed = System.currentTimeMillis() - attemptStartMs;
                log.error("[GeminiClient] Unexpected error calling Gemini after {}ms", attemptElapsed, ex);
                lastException = new GeminiApiException("Unexpected error executing Gemini generation: " + ex.getMessage(), ex, 500, GeminiApiException.ErrorCategory.NON_TRANSIENT);
                throw lastException;
            }
        }

        if (lastException != null) {
            throw lastException;
        }
        throw new GeminiApiException("Gemini execution failed after " + maxAttempts + " attempts", 500, GeminiApiException.ErrorCategory.TRANSIENT);
    }
}

