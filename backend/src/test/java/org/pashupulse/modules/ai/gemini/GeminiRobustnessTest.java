package org.pashupulse.modules.ai.gemini;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.pashupulse.config.GeminiProperties;
import org.pashupulse.config.SurveillanceZoneProperties;
import org.pashupulse.modules.advisory.rag.AdvisorySafetyValidator;
import org.pashupulse.modules.ai.audit.AiAuditLog;
import org.pashupulse.modules.ai.audit.AiAuditLogRepository;
import org.pashupulse.modules.ai.dto.PossibleConditionDto;
import org.pashupulse.modules.ai.dto.StructuredSymptomAssessment;
import org.pashupulse.modules.ai.dto.SymptomAssessmentContext;
import org.pashupulse.modules.ai.gemini.dto.GeminiContent;
import org.pashupulse.modules.ai.gemini.dto.GeminiPart;
import org.pashupulse.modules.ai.gemini.dto.GeminiRequestDto;
import org.pashupulse.modules.ai.gemini.dto.GeminiResponseDto;
import org.pashupulse.modules.animal.Animal;
import org.pashupulse.modules.animal.AnimalRepository;
import org.pashupulse.modules.animal.PassportTimelineRepository;
import org.pashupulse.modules.cases.SurveillanceCaseRepository;
import org.pashupulse.modules.report.*;
import org.pashupulse.modules.triage.DeterministicTriageEngine;
import org.pashupulse.modules.user.UserRepository;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;

import java.net.SocketTimeoutException;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.*;
import static org.springframework.test.web.client.response.MockRestResponseCreators.*;

@ExtendWith(MockitoExtension.class)
class GeminiRobustnessTest {

    // Dependencies for GeminiClient testing
    private GeminiProperties geminiProperties;
    private MockRestServiceServer mockServer;
    private List<Long> delaysRecorded;
    private GeminiClient geminiClient;

    // Dependencies for GeminiAiProvider testing
    private AdvisorySafetyValidator safetyValidator;
    private SurveillanceZoneProperties zoneProperties;
    private ObjectMapper objectMapper;
    private GeminiAiProvider geminiAiProvider;

    // Dependencies for DiseaseReportService testing
    @Mock
    private DiseaseReportRepository reportRepository;
    @Mock
    private SurveillanceCaseRepository caseRepository;
    @Mock
    private AnimalRepository animalRepository;
    @Mock
    private PassportTimelineRepository timelineRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private AiAuditLogRepository auditLogRepository;

    private DeterministicTriageEngine triageEngine;
    private DiseaseReportService reportService;

    private static final String SAMPLE_RESPONSE_JSON = """
            {
              "candidates": [
                {
                  "content": {
                    "parts": [
                      {
                        "text": "{\\"possibleConditions\\": [{\\"condition\\": \\"Suspected Foot and Mouth Disease (FMD)\\", \\"likelihood\\": \\"High\\", \\"reason\\": \\"Blisters\\"}], \\"overallAssessment\\": \\"Vesicular presentation\\", \\"confidence\\": \\"High\\", \\"urgency\\": \\"critical\\", \\"recommendedChecks\\": [\\"Oral exam\\"], \\"biosecurityActions\\": [\\"Isolate\\"]}"
                      }
                    ],
                    "role": "model"
                  },
                  "finishReason": "STOP",
                  "index": 0
                }
              ]
            }
            """;

    @BeforeEach
    void setUp() {
        objectMapper = new ObjectMapper();
        triageEngine = new DeterministicTriageEngine();
        safetyValidator = new AdvisorySafetyValidator();
        zoneProperties = new SurveillanceZoneProperties();

        geminiProperties = new GeminiProperties();
        geminiProperties.setApiKey("test-robustness-api-key");
        geminiProperties.setBaseUrl("https://generativelanguage.googleapis.com/v1beta");
        geminiProperties.setModel("gemini-3.5-flash-lite");
        geminiProperties.setTimeoutMs(2000);
        geminiProperties.setConnectTimeoutMs(1000);
        geminiProperties.setMaxRetries(2);
        geminiProperties.setRetryDelayMs(500);
        geminiProperties.setMaxRetryDelayMs(3000);
        geminiProperties.setEnabled(true);

        RestClient.Builder builder = RestClient.builder();
        mockServer = MockRestServiceServer.bindTo(builder).build();
        RestClient restClient = builder.build();

        delaysRecorded = new ArrayList<>();
        geminiClient = new GeminiClient(geminiProperties, restClient, delaysRecorded::add);

        geminiAiProvider = new GeminiAiProvider(geminiClient, geminiProperties, safetyValidator, zoneProperties, objectMapper);

        reportService = new DiseaseReportService(
                reportRepository,
                caseRepository,
                animalRepository,
                timelineRepository,
                triageEngine,
                userRepository,
                geminiAiProvider,
                auditLogRepository,
                objectMapper
        );

        lenient().when(reportRepository.save(any())).thenAnswer(invocation -> {
            DiseaseReport r = invocation.getArgument(0);
            if (r.getId() == null) r.setId("rep_robust_123");
            return r;
        });
        lenient().when(animalRepository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));
    }

    private Animal createSampleAnimal(String id, String type) {
        Animal a = new Animal();
        a.setId(id);
        a.setName("TestAnimal");
        a.setType(type);
        a.setBreed("Gir");
        a.setAge("3 Years");
        a.setGender("female");
        a.setVillage("Shirwal");
        a.setOwnerName("Ramesh Patil");
        a.setOwnerMobile("9876543210");
        return a;
    }

    private SymptomReportRequest createRequest(String animalId, List<String> symptoms, String desc) {
        SymptomReportRequest req = new SymptomReportRequest();
        req.setAnimalId(animalId);
        req.setSymptoms(symptoms);
        req.setDescription(desc);
        return req;
    }

    private GeminiRequestDto createSampleGeminiRequest() {
        GeminiRequestDto req = new GeminiRequestDto();
        req.setContents(List.of(new GeminiContent("user", "Assess symptoms")));
        return req;
    }

    // =========================================================================
    // SCENARIOS 1 - 6: RETRY & ERROR CLASSIFICATION
    // =========================================================================

    @Test
    @DisplayName("Scenario 1: Successful first attempt (0 retries, 1 attempt)")
    void scenario01_SuccessfulFirstAttempt() {
        mockServer.expect(requestTo("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent"))
                .andExpect(method(HttpMethod.POST))
                .andRespond(withSuccess(SAMPLE_RESPONSE_JSON, MediaType.APPLICATION_JSON));

        GeminiResponseDto response = geminiClient.generateContent(createSampleGeminiRequest());

        assertNotNull(response);
        assertEquals(1, response.getAttemptCount());
        assertEquals(0, response.getRetryCount());
        assertTrue(delaysRecorded.isEmpty(), "No backoff delay should be executed on first attempt success");
        mockServer.verify();
    }

    @Test
    @DisplayName("Scenario 2: First attempt timeout -> retry -> success")
    void scenario02_FirstAttemptTimeout_Retry_Success() {
        // Attempt 1: Timeout (transient)
        mockServer.expect(requestTo("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent"))
                .andExpect(method(HttpMethod.POST))
                .andRespond(withException(new SocketTimeoutException("Read timed out")));

        // Attempt 2: Success
        mockServer.expect(requestTo("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent"))
                .andExpect(method(HttpMethod.POST))
                .andRespond(withSuccess(SAMPLE_RESPONSE_JSON, MediaType.APPLICATION_JSON));

        GeminiResponseDto response = geminiClient.generateContent(createSampleGeminiRequest());

        assertNotNull(response);
        assertEquals(2, response.getAttemptCount());
        assertEquals(1, response.getRetryCount());
        assertEquals(1, delaysRecorded.size());
        assertEquals(500L, delaysRecorded.get(0));
        mockServer.verify();
    }

    @Test
    @DisplayName("Scenario 3: First attempt 429 rate limit -> retry -> success")
    void scenario03_FirstAttempt429_Retry_Success() {
        // Attempt 1: 429 Rate Limit (transient)
        mockServer.expect(requestTo("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent"))
                .andExpect(method(HttpMethod.POST))
                .andRespond(withStatus(HttpStatus.TOO_MANY_REQUESTS).body("{\"error\": {\"message\": \"Resource exhausted\"}}"));

        // Attempt 2: Success
        mockServer.expect(requestTo("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent"))
                .andExpect(method(HttpMethod.POST))
                .andRespond(withSuccess(SAMPLE_RESPONSE_JSON, MediaType.APPLICATION_JSON));

        GeminiResponseDto response = geminiClient.generateContent(createSampleGeminiRequest());

        assertNotNull(response);
        assertEquals(2, response.getAttemptCount());
        assertEquals(1, response.getRetryCount());
        assertEquals(1, delaysRecorded.size());
        mockServer.verify();
    }

    @Test
    @DisplayName("Scenario 4: First attempt 5xx server error -> retry -> success")
    void scenario04_FirstAttempt5xx_Retry_Success() {
        // Attempt 1: 503 Service Unavailable (transient)
        mockServer.expect(requestTo("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent"))
                .andExpect(method(HttpMethod.POST))
                .andRespond(withStatus(HttpStatus.SERVICE_UNAVAILABLE).body("{\"error\": {\"message\": \"Service Unavailable\"}}"));

        // Attempt 2: Success
        mockServer.expect(requestTo("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent"))
                .andExpect(method(HttpMethod.POST))
                .andRespond(withSuccess(SAMPLE_RESPONSE_JSON, MediaType.APPLICATION_JSON));

        GeminiResponseDto response = geminiClient.generateContent(createSampleGeminiRequest());

        assertNotNull(response);
        assertEquals(2, response.getAttemptCount());
        assertEquals(1, response.getRetryCount());
        assertEquals(1, delaysRecorded.size());
        mockServer.verify();
    }

    @Test
    @DisplayName("Scenario 5: All retries fail -> deterministic fallback")
    void scenario05_AllRetriesFail_DeterministicFallback() {
        // Configure 3 consecutive 500 errors (initial + 2 retries = 3 total attempts)
        for (int i = 0; i < 3; i++) {
            mockServer.expect(requestTo("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent"))
                    .andExpect(method(HttpMethod.POST))
                    .andRespond(withServerError().body("{\"error\": {\"message\": \"Internal Server Error\"}}"));
        }

        when(animalRepository.findById("anm_1")).thenReturn(Optional.of(createSampleAnimal("anm_1", "cow")));

        DiseaseReportResponseDto response = reportService.submitReport(
                createRequest("anm_1", List.of("fever", "mouth_blisters"), "Blisters on dental pad")
        );

        assertNotNull(response);
        assertEquals("DETERMINISTIC_FALLBACK", response.getAssessmentSource());
        assertEquals("DETERMINISTIC_FALLBACK", response.getAiProvider());
        assertEquals("critical", response.getPriority());
        assertNull(response.getAiLatencyMs(), "Failed Gemini call must leave report aiLatencyMs as null");
        assertEquals(2, delaysRecorded.size(), "Should have backed off twice before exhausting retries");
        mockServer.verify();
    }

    @Test
    @DisplayName("Scenario 6: Non-transient 401/403 -> no retry")
    void scenario06_NonTransient401_403_NoRetry() {
        // Attempt 1: 401 Unauthorized (non-transient)
        mockServer.expect(requestTo("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent"))
                .andExpect(method(HttpMethod.POST))
                .andRespond(withStatus(HttpStatus.UNAUTHORIZED).body("{\"error\": {\"message\": \"API key invalid\"}}"));

        GeminiApiException ex = assertThrows(GeminiApiException.class, () -> geminiClient.generateContent(createSampleGeminiRequest()));

        assertEquals(401, ex.getStatusCode());
        assertEquals(GeminiApiException.ErrorCategory.NON_TRANSIENT, ex.getErrorCategory());
        assertFalse(ex.isTransient());
        assertTrue(delaysRecorded.isEmpty(), "Non-transient 401 must NEVER trigger a retry backoff");
        mockServer.verify();
    }

    // =========================================================================
    // SCENARIOS 7 - 10: MALFORMED OUTPUT & BOUNDED BACKOFF
    // =========================================================================

    @Test
    @DisplayName("Scenario 7: Malformed JSON -> deterministic fallback without crashing")
    void scenario07_MalformedJson_DeterministicFallback() {
        String invalidJsonPayload = """
                {
                  "candidates": [
                    {
                      "content": {
                        "parts": [
                          { "text": "This is plain prose, not valid JSON output from LLM." }
                        ],
                        "role": "model"
                      }
                    }
                  ]
                }
                """;

        mockServer.expect(requestTo("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent"))
                .andExpect(method(HttpMethod.POST))
                .andRespond(withSuccess(invalidJsonPayload, MediaType.APPLICATION_JSON));

        when(animalRepository.findById("anm_1")).thenReturn(Optional.of(createSampleAnimal("anm_1", "cow")));

        DiseaseReportResponseDto response = reportService.submitReport(
                createRequest("anm_1", List.of("fever", "mouth_blisters"), "Blisters on dental pad")
        );

        assertNotNull(response);
        assertEquals("DETERMINISTIC_FALLBACK", response.getAssessmentSource());
        assertEquals("critical", response.getPriority());
        mockServer.verify();
    }

    @Test
    @DisplayName("Scenario 8: Markdown code fences in JSON -> safely normalized")
    void scenario08_MarkdownCodeFences_SafelyNormalized() {
        String fencedPayload = """
                {
                  "candidates": [
                    {
                      "content": {
                        "parts": [
                          {
                            "text": "```json\\n{\\"possibleConditions\\": [{\\"condition\\": \\"Suspected FMD\\", \\"likelihood\\": \\"High\\", \\"reason\\": \\"Oral vesicles\\"}], \\"overallAssessment\\": \\"FMD suspected\\", \\"confidence\\": \\"High\\", \\"urgency\\": \\"critical\\"}\\n```"
                          }
                        ],
                        "role": "model"
                      }
                    }
                  ]
                }
                """;

        mockServer.expect(requestTo("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent"))
                .andExpect(method(HttpMethod.POST))
                .andRespond(withSuccess(fencedPayload, MediaType.APPLICATION_JSON));

        SymptomAssessmentContext ctx = new SymptomAssessmentContext();
        ctx.setSpecies("cow");
        ctx.setSymptoms(List.of("fever", "mouth_blisters"));

        StructuredSymptomAssessment assessment = geminiAiProvider.assessSymptoms(ctx);

        assertNotNull(assessment);
        assertEquals("GEMINI", assessment.getAiProvider());
        assertEquals("critical", assessment.getUrgency());
        assertEquals(1, assessment.getPossibleConditions().size());
        assertEquals("Suspected FMD", assessment.getPossibleConditions().get(0).getCondition());
        mockServer.verify();
    }

    @Test
    @DisplayName("Scenario 9: Retry count respects configured maximum (maxRetries=1 -> exactly 2 attempts)")
    void scenario09_RetryCountRespectsConfiguredMaximum() {
        geminiProperties.setMaxRetries(1); // 1 initial + 1 retry = 2 total attempts

        for (int i = 0; i < 2; i++) {
            mockServer.expect(requestTo("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent"))
                    .andExpect(method(HttpMethod.POST))
                    .andRespond(withServerError().body("{\"error\": {\"message\": \"Gateway error\"}}"));
        }

        assertThrows(GeminiApiException.class, () -> geminiClient.generateContent(createSampleGeminiRequest()));

        assertEquals(1, delaysRecorded.size(), "With maxRetries=1, exactly 1 retry delay must occur");
        mockServer.verify();
    }

    @Test
    @DisplayName("Scenario 10: Backoff is exponential and bounded by maxRetryDelayMs")
    void scenario10_BackoffIsExponentialAndBounded() {
        long initial = 500;
        long maxDelay = 3000;

        assertEquals(500, GeminiClient.calculateBackoffDelay(0, initial, maxDelay));
        assertEquals(1000, GeminiClient.calculateBackoffDelay(1, initial, maxDelay));
        assertEquals(2000, GeminiClient.calculateBackoffDelay(2, initial, maxDelay));
        assertEquals(3000, GeminiClient.calculateBackoffDelay(3, initial, maxDelay)); // Capped at 3000
        assertEquals(3000, GeminiClient.calculateBackoffDelay(4, initial, maxDelay)); // Capped at 3000
        assertEquals(0, GeminiClient.calculateBackoffDelay(0, 0, maxDelay));
    }

    // =========================================================================
    // SCENARIOS 11 - 13: SANITIZATION & SECURITY
    // =========================================================================

    @Test
    @DisplayName("Scenario 11: No API key appears in audit logs")
    void scenario11_NoApiKeyInAuditLogs() {
        // Mock error containing API key in URL query string
        mockServer.expect(requestTo("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent"))
                .andExpect(method(HttpMethod.POST))
                .andRespond(withStatus(HttpStatus.BAD_GATEWAY).body("Failed connecting to https://api.google.com?key=AIzaSySecretApiKey12345"));

        geminiProperties.setMaxRetries(0); // Fail on first attempt
        when(animalRepository.findById("anm_1")).thenReturn(Optional.of(createSampleAnimal("anm_1", "cow")));

        reportService.submitReport(createRequest("anm_1", List.of("fever"), "Fever observation"));

        ArgumentCaptor<AiAuditLog> auditCaptor = ArgumentCaptor.forClass(AiAuditLog.class);
        verify(auditLogRepository).save(auditCaptor.capture());
        AiAuditLog savedLog = auditCaptor.getValue();

        assertNotNull(savedLog);
        assertNotNull(savedLog.getErrorMessage());
        assertFalse(savedLog.getErrorMessage().contains("AIzaSySecretApiKey12345"), "API key must be redacted");
        assertTrue(savedLog.getErrorMessage().contains("[REDACTED]"));
    }

    @Test
    @DisplayName("Scenario 12: No Authorization header appears in audit logs")
    void scenario12_NoAuthorizationHeaderInAuditLogs() {
        mockServer.expect(requestTo("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent"))
                .andExpect(method(HttpMethod.POST))
                .andRespond(withServerError().body("Error headers: Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9"));

        geminiProperties.setMaxRetries(0);
        when(animalRepository.findById("anm_1")).thenReturn(Optional.of(createSampleAnimal("anm_1", "cow")));

        reportService.submitReport(createRequest("anm_1", List.of("fever"), "Fever observation"));

        ArgumentCaptor<AiAuditLog> auditCaptor = ArgumentCaptor.forClass(AiAuditLog.class);
        verify(auditLogRepository).save(auditCaptor.capture());
        AiAuditLog savedLog = auditCaptor.getValue();

        assertNotNull(savedLog.getErrorMessage());
        assertFalse(savedLog.getErrorMessage().contains("eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9"));
        assertTrue(savedLog.getErrorMessage().contains("[REDACTED]"));
    }

    @Test
    @DisplayName("Scenario 13: No farmer PII appears in audit logs")
    void scenario13_NoFarmerPiiInAuditLogs() {
        mockServer.expect(requestTo("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent"))
                .andExpect(method(HttpMethod.POST))
                .andRespond(withSuccess(SAMPLE_RESPONSE_JSON, MediaType.APPLICATION_JSON));

        Animal cow = createSampleAnimal("anm_1", "cow");
        cow.setOwnerName("Secret Farmer Ramesh");
        cow.setOwnerMobile("9876543210");
        when(animalRepository.findById("anm_1")).thenReturn(Optional.of(cow));

        reportService.submitReport(createRequest("anm_1", List.of("fever", "mouth_blisters"), "Oral lesions"));

        ArgumentCaptor<AiAuditLog> auditCaptor = ArgumentCaptor.forClass(AiAuditLog.class);
        verify(auditLogRepository).save(auditCaptor.capture());
        AiAuditLog savedLog = auditCaptor.getValue();

        assertNotNull(savedLog.getInputMetadata());
        assertFalse(savedLog.getInputMetadata().contains("Secret Farmer Ramesh"), "Farmer name must not appear in inputMetadata");
        assertFalse(savedLog.getInputMetadata().contains("9876543210"), "Farmer phone must not appear in inputMetadata");
        assertTrue(savedLog.getInputMetadata().contains("\"attempts\":"));
        assertTrue(savedLog.getInputMetadata().contains("\"retries\":"));
    }

    // =========================================================================
    // SCENARIOS 14 - 16: CLINICAL SAFETY & PRIORITY INVARIANCE
    // =========================================================================

    @Test
    @DisplayName("Scenario 14: Deterministic CRITICAL cannot be downgraded by Gemini routine")
    void scenario14_DeterministicCritical_CannotBeDowngraded() {
        String routineResponse = """
                {
                  "candidates": [
                    {
                      "content": {
                        "parts": [
                          {
                            "text": "{\\"possibleConditions\\": [{\\"condition\\": \\"Mild Stomatitis\\", \\"likelihood\\": \\"Low\\", \\"reason\\": \\"Slight redness\\"}], \\"overallAssessment\\": \\"Mild signs\\", \\"confidence\\": \\"Low\\", \\"urgency\\": \\"routine\\"}"
                          }
                        ],
                        "role": "model"
                      }
                    }
                  ]
                }
                """;

        mockServer.expect(requestTo("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent"))
                .andExpect(method(HttpMethod.POST))
                .andRespond(withSuccess(routineResponse, MediaType.APPLICATION_JSON));

        when(animalRepository.findById("anm_1")).thenReturn(Optional.of(createSampleAnimal("anm_1", "cow")));

        DiseaseReportResponseDto response = reportService.submitReport(
                createRequest("anm_1", List.of("fever", "mouth_blisters"), "Oral vesicles")
        );

        assertEquals("critical", response.getPriority(), "Gemini routine must NEVER downgrade deterministic critical");
        assertEquals("CRITICAL", response.getRiskLevel());
        assertTrue(response.getRiskScore() >= 88);
    }

    @Test
    @DisplayName("Scenario 15: Deterministic URGENT cannot be downgraded by Gemini routine")
    void scenario15_DeterministicUrgent_CannotBeDowngraded() {
        String routineResponse = """
                {
                  "candidates": [
                    {
                      "content": {
                        "parts": [
                          {
                            "text": "{\\"possibleConditions\\": [{\\"condition\\": \\"Allergy\\", \\"likelihood\\": \\"Low\\", \\"reason\\": \\"Rash\\"}], \\"overallAssessment\\": \\"Mild rash\\", \\"confidence\\": \\"Low\\", \\"urgency\\": \\"routine\\"}"
                          }
                        ],
                        "role": "model"
                      }
                    }
                  ]
                }
                """;

        mockServer.expect(requestTo("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent"))
                .andExpect(method(HttpMethod.POST))
                .andRespond(withSuccess(routineResponse, MediaType.APPLICATION_JSON));

        when(animalRepository.findById("anm_1")).thenReturn(Optional.of(createSampleAnimal("anm_1", "cow")));

        // fever + skin_nodules triggers deterministic LSD -> urgent
        DiseaseReportResponseDto response = reportService.submitReport(
                createRequest("anm_1", List.of("fever", "skin_nodules"), "Circumscribed skin nodules")
        );

        assertEquals("urgent", response.getPriority(), "Gemini routine must NEVER downgrade deterministic urgent");
        assertEquals("HIGH", response.getRiskLevel());
        assertTrue(response.getRiskScore() >= 68);
    }

    @Test
    @DisplayName("Scenario 16: Gemini escalation still works (routine -> critical)")
    void scenario16_GeminiEscalation_Works() {
        String criticalResponse = """
                {
                  "candidates": [
                    {
                      "content": {
                        "parts": [
                          {
                            "text": "{\\"possibleConditions\\": [{\\"condition\\": \\"Septic Arthritis\\", \\"likelihood\\": \\"High\\", \\"reason\\": \\"Joint infection\\"}], \\"overallAssessment\\": \\"Severe joint infection\\", \\"confidence\\": \\"High\\", \\"urgency\\": \\"critical\\"}"
                          }
                        ],
                        "role": "model"
                      }
                    }
                  ]
                }
                """;

        mockServer.expect(requestTo("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent"))
                .andExpect(method(HttpMethod.POST))
                .andRespond(withSuccess(criticalResponse, MediaType.APPLICATION_JSON));

        when(animalRepository.findById("anm_1")).thenReturn(Optional.of(createSampleAnimal("anm_1", "cow")));

        // lameness alone is deterministic routine -> escalated by Gemini critical
        DiseaseReportResponseDto response = reportService.submitReport(
                createRequest("anm_1", List.of("lameness"), "Limping on right limb")
        );

        assertEquals("critical", response.getPriority(), "Gemini critical must escalate deterministic routine");
        assertEquals("CRITICAL", response.getRiskLevel());
    }

    // =========================================================================
    // SCENARIOS 17 - 20: LATENCY, PERSISTENCE, SAFETY & HISTORICAL
    // =========================================================================

    @Test
    @DisplayName("Scenario 17: Latency remains valid (successful attempt on report, total latency on audit log)")
    void scenario17_LatencySemantics_FinalAttemptOnReport_TotalOnAuditLog() {
        // Attempt 1: 503
        mockServer.expect(requestTo("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent"))
                .andExpect(method(HttpMethod.POST))
                .andRespond(withStatus(HttpStatus.SERVICE_UNAVAILABLE));

        // Attempt 2: Success
        mockServer.expect(requestTo("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent"))
                .andExpect(method(HttpMethod.POST))
                .andRespond(withSuccess(SAMPLE_RESPONSE_JSON, MediaType.APPLICATION_JSON));

        when(animalRepository.findById("anm_1")).thenReturn(Optional.of(createSampleAnimal("anm_1", "cow")));

        DiseaseReportResponseDto response = reportService.submitReport(
                createRequest("anm_1", List.of("fever", "mouth_blisters"), "Lesions")
        );

        assertNotNull(response.getAiLatencyMs());
        assertTrue(response.getAiLatencyMs() >= 0);

        ArgumentCaptor<AiAuditLog> auditCaptor = ArgumentCaptor.forClass(AiAuditLog.class);
        verify(auditLogRepository).save(auditCaptor.capture());
        AiAuditLog savedLog = auditCaptor.getValue();

        assertNotNull(savedLog.getLatencyMs());
        assertTrue(savedLog.getLatencyMs() >= response.getAiLatencyMs(),
                "Total audit log latency must be >= final attempt latency");
    }

    @Test
    @DisplayName("Scenario 18: Phase 2 AI assessment persistence fields are correctly populated")
    void scenario18_Phase2PersistenceFieldsPopulated() {
        mockServer.expect(requestTo("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent"))
                .andExpect(method(HttpMethod.POST))
                .andRespond(withSuccess(SAMPLE_RESPONSE_JSON, MediaType.APPLICATION_JSON));

        when(animalRepository.findById("anm_1")).thenReturn(Optional.of(createSampleAnimal("anm_1", "cow")));

        reportService.submitReport(createRequest("anm_1", List.of("fever", "mouth_blisters"), "Lesions"));

        ArgumentCaptor<DiseaseReport> reportCaptor = ArgumentCaptor.forClass(DiseaseReport.class);
        verify(reportRepository).save(reportCaptor.capture());
        DiseaseReport saved = reportCaptor.getValue();

        assertEquals("Vesicular presentation", saved.getOverallAssessment());
        assertEquals("High", saved.getConfidence());
        assertEquals("critical", saved.getPriority());
        assertEquals("GEMINI", saved.getAiProvider());
        assertEquals("gemini-3.5-flash-lite", saved.getAiModel());
        assertEquals("AI_GEMINI", saved.getAssessmentSource());
        assertNotNull(saved.getPossibleConditionsJson());
        assertNotNull(saved.getRecommendedChecksJson());
        assertNotNull(saved.getBiosecurityActionsJson());
    }

    @Test
    @DisplayName("Scenario 19: Phase 1 clinical safety guarantees (deterministic conditions & zoonotic preserved)")
    void scenario19_Phase1ClinicalSafety_ConditionsAndZoonoticPreserved() {
        mockServer.expect(requestTo("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent"))
                .andExpect(method(HttpMethod.POST))
                .andRespond(withSuccess(SAMPLE_RESPONSE_JSON, MediaType.APPLICATION_JSON));

        // Goat with skin_nodules and mouth_blisters triggers Orf with zoonotic warning
        when(animalRepository.findById("anm_goat")).thenReturn(Optional.of(createSampleAnimal("anm_goat", "goat")));

        DiseaseReportResponseDto response = reportService.submitReport(
                createRequest("anm_goat", List.of("skin_nodules", "mouth_blisters"), "Crusty scabs")
        );

        assertNotNull(response.getAiSuggestion());
        assertNotNull(response.getAiSuggestion().getZoonoticWarning(), "Zoonotic warning must be strictly preserved");
        assertTrue(response.getAiSuggestion().getZoonoticWarning().contains("CAUTION: Orf"));
        assertFalse(response.getAiSuggestion().getSuspectedConditions().isEmpty());
    }

    @Test
    @DisplayName("Scenario 20: Historical reports with null AI fields continue working seamlessly")
    void scenario20_HistoricalReportsWithNullAiFields_WorkSeamlessly() {
        DiseaseReport oldReport = new DiseaseReport();
        oldReport.setId("rep_historical_99");
        oldReport.setCaseNumber("CAS-9999");
        oldReport.setAnimalId("anm_old");
        oldReport.setAnimalName("OldAnimal");
        oldReport.setAnimalType("cow");
        oldReport.setSymptoms("cough");
        oldReport.setStatus("resolved");
        oldReport.setOverallAssessment(null);
        oldReport.setConfidence(null);
        oldReport.setPossibleConditionsJson(null);
        oldReport.setRecommendedChecksJson(null);
        oldReport.setBiosecurityActionsJson(null);
        oldReport.setAiLatencyMs(null);

        DiseaseReportResponseDto dto = reportService.mapToResponseDto(oldReport);

        assertNotNull(dto);
        assertEquals("rep_historical_99", dto.getReportId());
        assertEquals("CAS-9999", dto.getCaseNumber());
        assertEquals("routine", dto.getPriority());
        assertEquals(50, dto.getRiskScore());
        assertNull(dto.getAiLatencyMs());
        assertNotNull(dto.getAiSuggestion());
    }
}
