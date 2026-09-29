package org.pashupulse.modules.ai.gemini;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.pashupulse.config.GeminiProperties;
import org.pashupulse.modules.ai.gemini.dto.GeminiContent;
import org.pashupulse.modules.ai.gemini.dto.GeminiRequestDto;
import org.pashupulse.modules.ai.gemini.dto.GeminiResponseDto;
import org.springframework.http.HttpMethod; a
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;

import java.net.SocketTimeoutException;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.*;
import static org.springframework.test.web.client.response.MockRestResponseCreators.*;

class GeminiClientTest {

    private GeminiProperties properties;
    private RestClient restClient;
    private MockRestServiceServer mockServer;
    private GeminiClient client;

    @BeforeEach
    void setUp() {
        properties = new GeminiProperties();
        properties.setApiKey("test-dummy-api-key-12345");
        properties.setBaseUrl("https://generativelanguage.googleapis.com/v1beta");
        properties.setModel("gemini-3.5-flash-lite");
        properties.setTimeoutMs(2000);
        properties.setMaxRetries(0);
        properties.setRetryDelayMs(0);
        properties.setEnabled(true);

        RestClient.Builder builder = RestClient.builder();
        mockServer = MockRestServiceServer.bindTo(builder).build();
        restClient = builder.build();

        client = new GeminiClient(properties, restClient, millis -> {});
    }

    private GeminiRequestDto createSampleRequest() {
        GeminiRequestDto req = new GeminiRequestDto();
        req.setContents(List.of(new GeminiContent("user", "Assess symptoms for cow with fever and oral lesions")));
        return req;
    }

    @Test
    @DisplayName("1. Gemini Success 200 OK: Parses response body correctly")
    void testGenerateContent_Success() {
        String mockResponseJson = """
                {
                  "candidates": [
                    {
                      "content": {
                        "parts": [
                          { "text": "{\\"possibleConditions\\": []}" }
                        ],
                        "role": "model"
                      },
                      "finishReason": "STOP",
                      "index": 0
                    }
                  ],
                  "usageMetadata": {
                    "promptTokenCount": 50,
                    "candidatesTokenCount": 100,
                    "totalTokenCount": 150
                  }
                }
                """;

        mockServer.expect(requestTo("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent"))
                .andExpect(method(HttpMethod.POST))
                .andExpect(header("x-goog-api-key", "test-dummy-api-key-12345"))
                .andRespond(withSuccess(mockResponseJson, MediaType.APPLICATION_JSON));

        GeminiResponseDto response = client.generateContent(createSampleRequest());

        assertNotNull(response);
        assertEquals("{\"possibleConditions\": []}", response.extractFirstText());
        mockServer.verify();
    }

    @Test
    @DisplayName("2. Gemini HTTP 400 Bad Request: Throws GeminiApiException with code 400")
    void testGenerateContent_Http400() {
        mockServer.expect(requestTo("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent"))
                .andExpect(method(HttpMethod.POST))
                .andRespond(withStatus(HttpStatus.BAD_REQUEST).body("{\"error\": {\"message\": \"Invalid argument\"}}"));

        GeminiApiException ex = assertThrows(GeminiApiException.class, () -> client.generateContent(createSampleRequest()));
        assertEquals(400, ex.getStatusCode());
        assertTrue(ex.getMessage().contains("400"));
        mockServer.verify();
    }

    @Test
    @DisplayName("3. Gemini HTTP 401 Unauthorized: Throws GeminiApiException with code 401")
    void testGenerateContent_Http401() {
        mockServer.expect(requestTo("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent"))
                .andExpect(method(HttpMethod.POST))
                .andRespond(withStatus(HttpStatus.UNAUTHORIZED).body("{\"error\": {\"message\": \"API key not valid\"}}"));

        GeminiApiException ex = assertThrows(GeminiApiException.class, () -> client.generateContent(createSampleRequest()));
        assertEquals(401, ex.getStatusCode());
        mockServer.verify();
    }

    @Test
    @DisplayName("4. Gemini HTTP 429 Rate Limit: Throws GeminiApiException with code 429")
    void testGenerateContent_Http429() {
        mockServer.expect(requestTo("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent"))
                .andExpect(method(HttpMethod.POST))
                .andRespond(withStatus(HttpStatus.TOO_MANY_REQUESTS).body("{\"error\": {\"message\": \"Quota exceeded\"}}"));

        GeminiApiException ex = assertThrows(GeminiApiException.class, () -> client.generateContent(createSampleRequest()));
        assertEquals(429, ex.getStatusCode());
        mockServer.verify();
    }

    @Test
    @DisplayName("5. Gemini HTTP 500 Server Error: Throws GeminiApiException with code 500")
    void testGenerateContent_Http500() {
        mockServer.expect(requestTo("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent"))
                .andExpect(method(HttpMethod.POST))
                .andRespond(withServerError().body("{\"error\": {\"message\": \"Internal backend error\"}}"));

        GeminiApiException ex = assertThrows(GeminiApiException.class, () -> client.generateContent(createSampleRequest()));
        assertEquals(500, ex.getStatusCode());
        mockServer.verify();
    }

    @Test
    @DisplayName("6. Missing API Key: Throws GeminiApiException with 503 without sending HTTP request")
    void testGenerateContent_MissingApiKey() {
        properties.setApiKey(""); // Blank key

        GeminiApiException ex = assertThrows(GeminiApiException.class, () -> client.generateContent(createSampleRequest()));
        assertEquals(503, ex.getStatusCode());
    }

    @Test
    @DisplayName("7. Disabled in Configuration: Throws GeminiApiException with 503")
    void testGenerateContent_Disabled() {
        properties.setEnabled(false);

        GeminiApiException ex = assertThrows(GeminiApiException.class, () -> client.generateContent(createSampleRequest()));
        assertEquals(503, ex.getStatusCode());
    }

    @Test
    @DisplayName("8. Timeout Configuration: Default read timeout is 20000ms and connect timeout is 5000ms")
    void testTimeoutConfiguration() {
        GeminiProperties props = new GeminiProperties();
        assertEquals(20000, props.getTimeoutMs());
        assertEquals(5000, props.getConnectTimeoutMs());

        props.setTimeoutMs(25000);
        props.setConnectTimeoutMs(8000);
        assertEquals(25000, props.getTimeoutMs());
        assertEquals(8000, props.getConnectTimeoutMs());
    }

    @Test
    @DisplayName("9. Model Configuration: Default model is gemini-3.5-flash-lite")
    void testDefaultModelConfiguration() {
        GeminiProperties props = new GeminiProperties();
        assertEquals("gemini-3.5-flash-lite", props.getModel());
    }
}
