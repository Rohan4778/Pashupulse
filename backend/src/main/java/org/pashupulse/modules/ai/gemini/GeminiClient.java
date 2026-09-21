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

    private final GeminiProperties geminiProperties;
    private final RestClient restClient;

    @org.springframework.beans.factory.annotation.Autowired
    public GeminiClient(GeminiProperties geminiProperties) {
        this.geminiProperties = geminiProperties;

        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(geminiProperties.getTimeoutMs());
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

    public GeminiResponseDto generateContent(GeminiRequestDto request) {
        if (!geminiProperties.isConfigured()) {
            throw new GeminiApiException("Gemini API is not configured or is disabled. Falling back to local engine.", 503);
        }

        String model = geminiProperties.getModel();
        String endpoint = String.format("%s/models/%s:generateContent",
                geminiProperties.getBaseUrl(), model);

        long startMs = System.currentTimeMillis();

        try {
            GeminiResponseDto response = restClient.post()
                    .uri(endpoint)
                    .header("x-goog-api-key", geminiProperties.getApiKey())
                    .contentType(MediaType.APPLICATION_JSON)
                    .accept(MediaType.APPLICATION_JSON)
                    .body(request)
                    .retrieve()
                    .body(GeminiResponseDto.class);

            long elapsed = System.currentTimeMillis() - startMs;
            log.info("[GeminiClient] Generated content successfully using model={} in {}ms", model, elapsed);
            return response;

        } catch (RestClientResponseException ex) {
            long elapsed = System.currentTimeMillis() - startMs;
            int status = ex.getStatusCode().value();
            log.warn("[GeminiClient] External API error (HTTP {}) using model={} after {}ms: {}",
                    status, model, elapsed, ex.getStatusText());
            throw new GeminiApiException("Gemini API returned HTTP " + status + ": " + ex.getStatusText(), status);

        } catch (ResourceAccessException ex) {
            long elapsed = System.currentTimeMillis() - startMs;
            log.warn("[GeminiClient] Network/Timeout error using model={} after {}ms: {}",
                    model, elapsed, ex.getMessage());
            throw new GeminiApiException("Gemini API request timed out or connection failed after " + elapsed + "ms", ex, true);

        } catch (Exception ex) {
            long elapsed = System.currentTimeMillis() - startMs;
            log.error("[GeminiClient] Unexpected error calling Gemini after {}ms", elapsed, ex);
            throw new GeminiApiException("Unexpected error executing Gemini generation: " + ex.getMessage(), ex, false);
        }
    }
}

