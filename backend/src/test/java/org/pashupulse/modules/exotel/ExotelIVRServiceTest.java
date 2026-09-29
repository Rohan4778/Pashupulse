package org.pashupulse.modules.exotel;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.pashupulse.modules.ivr.IVRGatewayService;
import org.pashupulse.modules.ivr.IVRInputRequest;
import org.pashupulse.modules.ivr.IVRSessionResponseDto;
import org.pashupulse.modules.ivr.IVRSessionStartRequest;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class ExotelIVRServiceTest {

    @Mock
    private ExotelSessionRepository exotelSessionRepository;

    @Mock
    private IVRGatewayService ivrGatewayService;

    private ExotelProperties exotelProperties;
    private ExotelIVRService exotelIVRService;

    // Simulated PostgreSQL persistent store
    private Map<String, ExotelCallSession> dbStore;

    @BeforeEach
    void setUp() {
        exotelProperties = new ExotelProperties();
        exotelProperties.setEnabled(true);

        dbStore = new HashMap<>();

        // Wire mock repository to simulated persistent database
        lenient().when(exotelSessionRepository.findByIdempotencyKey(anyString())).thenAnswer(inv -> {
            String key = inv.getArgument(0);
            return Optional.ofNullable(dbStore.get(key));
        });

        lenient().when(exotelSessionRepository.findTopByCallSidOrderByCreatedAtDesc(anyString())).thenAnswer(inv -> {
            String callSid = inv.getArgument(0);
            return dbStore.values().stream()
                    .filter(s -> callSid.equals(s.getCallSid()))
                    .max(Comparator.comparing(ExotelCallSession::getCreatedAt));
        });

        lenient().when(exotelSessionRepository.save(any(ExotelCallSession.class))).thenAnswer(inv -> {
            ExotelCallSession s = inv.getArgument(0);
            if (s.getCreatedAt() == null) {
                s.setCreatedAt(Instant.now());
            }
            dbStore.put(s.getIdempotencyKey(), s);
            return s;
        });

        // Default session start
        IVRSessionResponseDto initialSession = new IVRSessionResponseDto();
        initialSession.setSessionId("ivr_sess_test_101");
        initialSession.setCallerPhone("9876543210");
        initialSession.setCurrentState("MAIN_MENU");

        lenient().when(ivrGatewayService.startSession(any(IVRSessionStartRequest.class))).thenReturn(initialSession);

        // Default input processing: Key 1 -> ANIMAL_SELECTION, Key 2 -> STATUS_CHECK
        lenient().when(ivrGatewayService.processInput(any(IVRInputRequest.class))).thenAnswer(inv -> {
            IVRInputRequest req = inv.getArgument(0);
            String digits = req != null ? req.getInput() : "";
            IVRSessionResponseDto dto = new IVRSessionResponseDto();
            dto.setSessionId(req != null ? req.getSessionId() : "ivr_sess_test_101");

            if ("2".equals(digits)) {
                dto.setCurrentState("STATUS_CHECK");
                dto.setPromptText("Your report status is UNDER_REVIEW");
            } else {
                dto.setCurrentState("ANIMAL_SELECTION");
                dto.setPromptText("Select Animal: 1 for Cow, 2 for Buffalo");
            }
            return dto;
        });

        exotelIVRService = new ExotelIVRService(
                exotelSessionRepository,
                ivrGatewayService,
                exotelProperties
        );
    }

    // ==========================================
    // STAGE: MENU TESTS
    // ==========================================

    @Test
    void testStageMenu_Keypress1_CreatesReportSession() {
        ExotelPassthruResponseDto response = exotelIVRService.processPassthru(
                "call_ex_001",
                "+919876543210",
                "02212345678",
                "incoming",
                "1",
                "flow_1",
                "menu"
        );

        assertNotNull(response);
        assertEquals("SUCCESS", response.getStatus());
        assertEquals("call_ex_001", response.getCallSid());
        assertEquals("exotel-call_ex_001-stage-menu-1", response.getExternalCallId());
        assertEquals("1", response.getNormalizedDigits());
        assertEquals("menu", response.getStage());
        assertEquals("REPORT_DISEASE", response.getAction());
        assertEquals("ANIMAL_SELECTION", response.getCurrentState());
        assertEquals("ivr_sess_test_101", response.getSessionId());

        verify(ivrGatewayService, times(1)).startSession(any());
        verify(ivrGatewayService, times(1)).processInput(any());
        verify(exotelSessionRepository, times(1)).save(any());
    }

    @Test
    void testStageMenu_Keypress2_CreatesStatusSession() {
        ExotelPassthruResponseDto response = exotelIVRService.processPassthru(
                "call_ex_002",
                "09876543210",
                "02212345678",
                "incoming",
                "2",
                null,
                "menu"
        );

        assertNotNull(response);
        assertEquals("SUCCESS", response.getStatus());
        assertEquals("call_ex_002", response.getCallSid());
        assertEquals("exotel-call_ex_002-stage-menu-2", response.getExternalCallId());
        assertEquals("2", response.getNormalizedDigits());
        assertEquals("menu", response.getStage());
        assertEquals("CHECK_STATUS", response.getAction());
        assertEquals("ivr_sess_test_101", response.getSessionId());
    }

    @Test
    void testStageMenu_DefaultWhenStageOmitted() {
        // Backward-compatible 6-arg call
        ExotelPassthruResponseDto response = exotelIVRService.processPassthru(
                "call_ex_legacy",
                "9876543210",
                null,
                null,
                "1",
                null
        );

        assertNotNull(response);
        assertEquals("SUCCESS", response.getStatus());
        assertEquals("menu", response.getStage());
        assertEquals("exotel-call_ex_legacy-stage-menu-1", response.getExternalCallId());
    }

    // ==========================================
    // FULL MULTI-STAGE PROGRESSION: MENU -> ANIMAL -> SYMPTOM -> CONFIRM
    // ==========================================

    @Test
    void testFullMultiStageProgression_Success() {
        String callSid = "call_full_flow_01";
        String phone = "+919876543210";

        // Step 1: Menu (Report Disease)
        IVRSessionResponseDto menuStageResp = new IVRSessionResponseDto();
        menuStageResp.setSessionId("ivr_sess_test_101");
        menuStageResp.setCurrentState("ANIMAL_SELECTION");

        // Step 2: Animal Selection
        IVRSessionResponseDto animalStageResp = new IVRSessionResponseDto();
        animalStageResp.setSessionId("ivr_sess_test_101");
        animalStageResp.setCurrentState("SYMPTOM_SELECTION");
        animalStageResp.setSelectedAnimalName("Cow (ID: cow-101)");

        // Step 3: Symptom Selection
        IVRSessionResponseDto symptomStageResp = new IVRSessionResponseDto();
        symptomStageResp.setSessionId("ivr_sess_test_101");
        symptomStageResp.setCurrentState("CONFIRMATION");
        symptomStageResp.setSelectedSymptoms(List.of("High Fever", "Blisters"));

        // Step 4: Confirmation & Submission
        IVRSessionResponseDto confirmStageResp = new IVRSessionResponseDto();
        confirmStageResp.setSessionId("ivr_sess_test_101");
        confirmStageResp.setCurrentState("COMPLETED");
        confirmStageResp.setCaseNumber("CAS-2026-0042");

        when(ivrGatewayService.processInput(any(IVRInputRequest.class)))
                .thenReturn(menuStageResp, animalStageResp, symptomStageResp, confirmStageResp);

        // Step 1 Execution
        ExotelPassthruResponseDto step1 = exotelIVRService.processPassthru(
                callSid, phone, null, "incoming", "1", null, "menu"
        );
        assertEquals("SUCCESS", step1.getStatus());
        assertEquals("menu", step1.getStage());
        assertEquals("REPORT_DISEASE", step1.getAction());
        assertEquals("ANIMAL_SELECTION", step1.getCurrentState());

        // Step 2 Execution
        ExotelPassthruResponseDto step2 = exotelIVRService.processPassthru(
                callSid, phone, null, "incoming", "1", null, "animal"
        );
        assertEquals("SUCCESS", step2.getStatus());
        assertEquals("animal", step2.getStage());
        assertEquals("SELECT_ANIMAL", step2.getAction());
        assertEquals("SYMPTOM_SELECTION", step2.getCurrentState());
        assertEquals("exotel-call_full_flow_01-stage-animal-1", step2.getExternalCallId());

        // Step 3 Execution
        ExotelPassthruResponseDto step3 = exotelIVRService.processPassthru(
                callSid, phone, null, "incoming", "2", null, "symptom"
        );
        assertEquals("SUCCESS", step3.getStatus());
        assertEquals("symptom", step3.getStage());
        assertEquals("SELECT_SYMPTOM", step3.getAction());
        assertEquals("CONFIRMATION", step3.getCurrentState());
        assertEquals("exotel-call_full_flow_01-stage-symptom-2", step3.getExternalCallId());

        // Step 4 Execution
        ExotelPassthruResponseDto step4 = exotelIVRService.processPassthru(
                callSid, phone, null, "incoming", "1", null, "confirm"
        );
        assertEquals("SUCCESS", step4.getStatus());
        assertEquals("confirm", step4.getStage());
        assertEquals("CONFIRMED_AND_SUBMITTED", step4.getAction());
        assertEquals("COMPLETED", step4.getCurrentState());
        assertEquals("CAS-2026-0042", step4.getCaseNumber());
        assertEquals("exotel-call_full_flow_01-stage-confirm-1", step4.getExternalCallId());

        // Ensure database stored records for all 4 stages
        assertTrue(dbStore.containsKey("exotel-call_full_flow_01-stage-menu-1"));
        assertTrue(dbStore.containsKey("exotel-call_full_flow_01-stage-animal-1"));
        assertTrue(dbStore.containsKey("exotel-call_full_flow_01-stage-symptom-2"));
        assertTrue(dbStore.containsKey("exotel-call_full_flow_01-stage-confirm-1"));

        ExotelCallSession finalDbSession = dbStore.get("exotel-call_full_flow_01-stage-confirm-1");
        assertEquals("CAS-2026-0042", finalDbSession.getCaseNumber());
    }

    // ==========================================
    // STAGE: CONFIRMATION CANCELLATION (Keypress 2)
    // ==========================================

    @Test
    void testConfirmStage_Keypress2_CancelsReportAndReturnsZeroCases() {
        String callSid = "call_cancel_flow_01";
        String phone = "9876543210";

        IVRSessionResponseDto menuResp = new IVRSessionResponseDto();
        menuResp.setSessionId("ivr_sess_test_101");
        menuResp.setCurrentState("ANIMAL_SELECTION");

        IVRSessionResponseDto cancelResp = new IVRSessionResponseDto();
        cancelResp.setSessionId("ivr_sess_test_101");
        cancelResp.setCurrentState("MAIN_MENU");
        cancelResp.setCaseNumber(null);

        when(ivrGatewayService.processInput(any(IVRInputRequest.class)))
                .thenReturn(menuResp, cancelResp);

        // Step 1: Start menu
        exotelIVRService.processPassthru(callSid, phone, null, null, "1", null, "menu");

        // Step 2: Confirm stage with keypress 2 (Cancel)
        ExotelPassthruResponseDto response = exotelIVRService.processPassthru(
                callSid, phone, null, null, "2", null, "confirm"
        );

        assertEquals("CANCELLED", response.getStatus());
        assertEquals("confirm", response.getStage());
        assertEquals("CANCELLED", response.getAction());
        assertEquals("MAIN_MENU", response.getCurrentState());
        assertNull(response.getCaseNumber());
    }

    // ==========================================
    // ANIMAL OWNERSHIP VALIDATION
    // ==========================================

    @Test
    void testAnimalStage_UnownedAnimalIndex_ThrowsIllegalArgumentException() {
        String callSid = "call_unowned_animal";
        String phone = "9876543210";

        IVRSessionResponseDto menuResp = new IVRSessionResponseDto();
        menuResp.setSessionId("ivr_sess_test_101");
        menuResp.setCurrentState("ANIMAL_SELECTION");

        IVRSessionResponseDto unownedResp = new IVRSessionResponseDto();
        unownedResp.setSessionId("ivr_sess_test_101");
        unownedResp.setCurrentState("ANIMAL_SELECTION"); // FSM stays in ANIMAL_SELECTION on unowned index

        when(ivrGatewayService.processInput(any(IVRInputRequest.class)))
                .thenReturn(menuResp, unownedResp);

        // Step 1: Start menu
        exotelIVRService.processPassthru(callSid, phone, null, null, "1", null, "menu");

        // Step 2: Animal selection with digit 99 (mock returns state ANIMAL_SELECTION)
        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class, () ->
                exotelIVRService.processPassthru(callSid, phone, null, null, "99", null, "animal"));

        assertTrue(ex.getMessage().contains("does not own an animal"));
    }

    // ==========================================
    // STAGE VALIDATION & MISSING SESSION
    // ==========================================

    @Test
    void testAnimalStage_WithoutPriorMenuSession_ThrowsIllegalArgumentException() {
        // Attempt to call animal stage without a previous menu stage
        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class, () ->
                exotelIVRService.processPassthru("call_no_session", "9876543210", null, null, "1", null, "animal"));

        assertTrue(ex.getMessage().contains("No active Exotel call session found"));
    }

    @Test
    void testUnsupportedStage_ThrowsIllegalArgumentException() {
        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class, () ->
                exotelIVRService.processPassthru("call_bad_stage", "9876543210", null, null, "1", null, "invalid_stage"));

        assertTrue(ex.getMessage().contains("Unsupported stage: invalid_stage"));
    }

    @Test
    void testSymptomStage_InvalidDigit_ThrowsIllegalArgumentException() {
        String callSid = "call_bad_sym";
        String phone = "9876543210";

        exotelIVRService.processPassthru(callSid, phone, null, null, "1", null, "menu");

        // Digit 9 is invalid for symptom selection (must be 1-6)
        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class, () ->
                exotelIVRService.processPassthru(callSid, phone, null, null, "9", null, "symptom"));

        assertTrue(ex.getMessage().contains("Expected digit between 1 and 6"));
    }

    // ==========================================
    // IDEMPOTENCY & RESTART TESTS
    // ==========================================

    @Test
    void testSameCallSidAndStage_DuplicateReturnsAlreadyExists() {
        ExotelPassthruResponseDto first = exotelIVRService.processPassthru(
                "call_ex_dup",
                "9876543210",
                null,
                null,
                "1",
                null,
                "menu"
        );
        assertEquals("SUCCESS", first.getStatus());

        ExotelPassthruResponseDto second = exotelIVRService.processPassthru(
                "call_ex_dup",
                "9876543210",
                null,
                null,
                "1",
                null,
                "menu"
        );
        assertEquals("ALREADY_EXISTS", second.getStatus());
        assertEquals(first.getExternalCallId(), second.getExternalCallId());
        assertEquals(first.getSessionId(), second.getSessionId());

        verify(ivrGatewayService, times(1)).startSession(any());
        verify(ivrGatewayService, times(1)).processInput(any());
    }

    @Test
    void testSameCallSid_AfterSimulatedRestart_ReturnsPersistentSessionFromDb() {
        ExotelPassthruResponseDto initial = exotelIVRService.processPassthru(
                "call_ex_restart",
                "9876543210",
                null,
                null,
                "1",
                null,
                "menu"
        );
        assertEquals("SUCCESS", initial.getStatus());
        assertTrue(dbStore.containsKey("exotel-call_ex_restart-stage-menu-1"));

        // Simulate complete application restart
        exotelIVRService.clearMemoryCache();

        // Re-send identical request after restart
        ExotelPassthruResponseDto replay = exotelIVRService.processPassthru(
                "call_ex_restart",
                "9876543210",
                null,
                null,
                "1",
                null,
                "menu"
        );

        assertEquals("ALREADY_EXISTS", replay.getStatus());
        assertEquals("call_ex_restart", replay.getCallSid());
        assertEquals("exotel-call_ex_restart-stage-menu-1", replay.getExternalCallId());
        assertEquals(initial.getSessionId(), replay.getSessionId());

        // Verify gateway was NOT invoked a second time on replay after restart
        verify(ivrGatewayService, times(1)).startSession(any());
    }

    @Test
    void testLegacyIdempotencyKey_RecognizedOnMenuStage() {
        // Pre-populate DB with legacy Phase 2 key format: exotel-<CallSid>-stage<digits>
        ExotelCallSession legacy = new ExotelCallSession();
        legacy.setId("sess_legacy_01");
        legacy.setIdempotencyKey("exotel-call_legacy_99-stage1");
        legacy.setCallSid("call_legacy_99");
        legacy.setCallerPhone("9876543210");
        legacy.setDigits("1");
        legacy.setAction("REPORT_DISEASE");
        legacy.setPashupulseSessionId("ivr_sess_legacy_101");
        legacy.setStatus("SUCCESS");
        legacy.setCreatedAt(Instant.now());
        dbStore.put(legacy.getIdempotencyKey(), legacy);

        // Replay with menu stage
        ExotelPassthruResponseDto resp = exotelIVRService.processPassthru(
                "call_legacy_99",
                "9876543210",
                null,
                null,
                "1",
                null,
                "menu"
        );

        assertEquals("ALREADY_EXISTS", resp.getStatus());
        assertEquals("call_legacy_99", resp.getCallSid());
        assertEquals("exotel-call_legacy_99-stage1", resp.getExternalCallId());
        assertEquals("ivr_sess_legacy_101", resp.getSessionId());
    }

    // ==========================================
    // INPUT NORMALIZATION & VALIDATION TESTS
    // ==========================================

    @Test
    void testQuotedDigits_NormalizedProperly() {
        assertEquals("1", exotelIVRService.normalizeDigits("\"1\""));
        assertEquals("2", exotelIVRService.normalizeDigits("\"2\""));
        assertEquals("1", exotelIVRService.normalizeDigits("'1'"));
        assertEquals("1", exotelIVRService.normalizeDigits(" 1 "));
        assertEquals("1", exotelIVRService.normalizeDigits("\" 1 \""));

        ExotelPassthruResponseDto response = exotelIVRService.processPassthru(
                "call_ex_quotes",
                "9876543210",
                null,
                null,
                "\"1\"",
                null,
                "menu"
        );

        assertEquals("1", response.getNormalizedDigits());
        assertEquals("REPORT_DISEASE", response.getAction());
    }

    @Test
    void testMissingCallSid_ThrowsException() {
        IllegalArgumentException ex1 = assertThrows(IllegalArgumentException.class, () ->
                exotelIVRService.processPassthru(null, "9876543210", null, null, "1", null, "menu"));
        assertTrue(ex1.getMessage().contains("CallSid"));

        IllegalArgumentException ex2 = assertThrows(IllegalArgumentException.class, () ->
                exotelIVRService.processPassthru("   ", "9876543210", null, null, "1", null, "menu"));
        assertTrue(ex2.getMessage().contains("CallSid"));
    }

    @Test
    void testInvalidCaller_ThrowsException() {
        assertThrows(IllegalArgumentException.class, () ->
                exotelIVRService.processPassthru("call_123", null, null, null, "1", null, "menu"));

        assertThrows(IllegalArgumentException.class, () ->
                exotelIVRService.processPassthru("call_123", "abcde", null, null, "1", null, "menu"));

        assertThrows(IllegalArgumentException.class, () ->
                exotelIVRService.processPassthru("call_123", "12345", null, null, "1", null, "menu"));
    }

    @Test
    void testInvalidDigits_ThrowsException() {
        assertThrows(IllegalArgumentException.class, () ->
                exotelIVRService.processPassthru("call_123", "9876543210", null, null, null, null, "menu"));

        assertThrows(IllegalArgumentException.class, () ->
                exotelIVRService.processPassthru("call_123", "9876543210", null, null, "9", null, "menu"));
    }

    @Test
    void testMaskPhone() {
        assertEquals("98****3210", exotelIVRService.maskPhone("9876543210"));
        assertEquals("91****5678", exotelIVRService.maskPhone("9123455678"));
        assertEquals("****", exotelIVRService.maskPhone("123"));
        assertEquals("****", exotelIVRService.maskPhone(null));
    }

    // ==========================================
    // STEP 13: SESSION TTL & FRESHNESS TESTS
    // ==========================================

    static class MutableClock extends Clock {
        private Instant currentInstant;
        private final ZoneId zone = ZoneOffset.UTC;

        MutableClock(Instant startInstant) {
            this.currentInstant = startInstant;
        }

        public void advance(Duration duration) {
            this.currentInstant = this.currentInstant.plus(duration);
        }

        @Override
        public ZoneId getZone() { return zone; }

        @Override
        public Clock withZone(ZoneId zone) { return this; }

        @Override
        public Instant instant() { return currentInstant; }
    }

    @Test
    void testFreshSession_Under15Minutes_Succeeds() {
        MutableClock testClock = new MutableClock(Instant.parse("2026-09-24T12:00:00Z"));
        ExotelIVRService serviceWithClock = new ExotelIVRService(
                exotelSessionRepository, ivrGatewayService, exotelProperties, testClock
        );

        String callSid = "call_fresh_01";
        String phone = "9876543210";

        // T0: menu stage
        ExotelPassthruResponseDto menuResp = serviceWithClock.processPassthru(
                callSid, phone, null, "incoming", "1", null, "menu"
        );
        assertEquals("SUCCESS", menuResp.getStatus());

        // T0 + 10 minutes (< 15 min): animal stage
        testClock.advance(Duration.ofMinutes(10));

        IVRSessionResponseDto animalStageResp = new IVRSessionResponseDto();
        animalStageResp.setSessionId("ivr_sess_test_101");
        animalStageResp.setCurrentState("SYMPTOM_SELECTION");
        animalStageResp.setSelectedAnimalName("Cow");
        when(ivrGatewayService.processInput(any())).thenReturn(animalStageResp);

        ExotelPassthruResponseDto animalResp = serviceWithClock.processPassthru(
                callSid, phone, null, "incoming", "1", null, "animal"
        );
        assertEquals("SUCCESS", animalResp.getStatus());
        assertEquals("animal", animalResp.getStage());
    }

    @Test
    void testExpiredSession_Over15Minutes_ThrowsException() {
        MutableClock testClock = new MutableClock(Instant.parse("2026-09-24T12:00:00Z"));
        ExotelIVRService serviceWithClock = new ExotelIVRService(
                exotelSessionRepository, ivrGatewayService, exotelProperties, testClock
        );

        String callSid = "call_expired_01";
        String phone = "9876543210";

        // T0: menu stage
        serviceWithClock.processPassthru(callSid, phone, null, "incoming", "1", null, "menu");

        // T0 + 16 minutes (> 15 min): animal stage
        testClock.advance(Duration.ofMinutes(16));

        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class, () ->
                serviceWithClock.processPassthru(callSid, phone, null, "incoming", "1", null, "animal")
        );
        assertEquals("Exotel call session has expired.", ex.getMessage());
    }

    @Test
    void testAbandonedSession_OlderThan15Minutes_CannotContinue() {
        MutableClock testClock = new MutableClock(Instant.parse("2026-09-24T12:00:00Z"));
        ExotelIVRService serviceWithClock = new ExotelIVRService(
                exotelSessionRepository, ivrGatewayService, exotelProperties, testClock
        );

        String callSid = "call_abandoned_01";
        String phone = "9876543210";

        // T0: menu stage
        serviceWithClock.processPassthru(callSid, phone, null, "incoming", "1", null, "menu");

        // Advance 2 hours (e.g. caller hung up hours ago)
        testClock.advance(Duration.ofHours(2));

        // Attempting to submit symptom or confirm on abandoned session is rejected
        IllegalArgumentException exSymptom = assertThrows(IllegalArgumentException.class, () ->
                serviceWithClock.processPassthru(callSid, phone, null, "incoming", "1", null, "symptom")
        );
        assertEquals("Exotel call session has expired.", exSymptom.getMessage());

        IllegalArgumentException exConfirm = assertThrows(IllegalArgumentException.class, () ->
                serviceWithClock.processPassthru(callSid, phone, null, "incoming", "1", null, "confirm")
        );
        assertEquals("Exotel call session has expired.", exConfirm.getMessage());
    }

    @Test
    void testTTLBoundary_DeterministicBehavior() {
        MutableClock testClock = new MutableClock(Instant.parse("2026-09-24T12:00:00Z"));
        ExotelIVRService serviceWithClock = new ExotelIVRService(
                exotelSessionRepository, ivrGatewayService, exotelProperties, testClock
        );

        String callSid = "call_boundary_01";
        String phone = "9876543210";

        // T0: menu stage
        serviceWithClock.processPassthru(callSid, phone, null, "incoming", "1", null, "menu");

        IVRSessionResponseDto animalStageResp = new IVRSessionResponseDto();
        animalStageResp.setSessionId("ivr_sess_test_101");
        animalStageResp.setCurrentState("SYMPTOM_SELECTION");
        animalStageResp.setSelectedAnimalName("Cow");
        when(ivrGatewayService.processInput(any())).thenReturn(animalStageResp);

        // T0 + 14 minutes 59 seconds: within TTL -> succeeds
        testClock.advance(Duration.ofSeconds(14 * 60 + 59));
        ExotelPassthruResponseDto resp = serviceWithClock.processPassthru(
                callSid, phone, null, "incoming", "1", null, "animal"
        );
        assertEquals("SUCCESS", resp.getStatus());

        // Now advance past 15 minutes from last session (animal session created at 12:14:59)
        // Advance clock by 15 minutes and 2 seconds
        testClock.advance(Duration.ofSeconds(15 * 60 + 2));

        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class, () ->
                serviceWithClock.processPassthru(callSid, phone, null, "incoming", "1", null, "symptom")
        );
        assertEquals("Exotel call session has expired.", ex.getMessage());
    }

    @Test
    void testCompletedCallSid_NewMenuRequest_Rejected() {
        String callSid = "call_completed_01";
        String phone = "9876543210";

        // Pre-populate completed session in dbStore
        ExotelCallSession completedSession = new ExotelCallSession();
        completedSession.setId("sess_comp_01");
        completedSession.setIdempotencyKey("exotel-" + callSid + "-stage-confirm-1");
        completedSession.setCallSid(callSid);
        completedSession.setCallerPhone(phone);
        completedSession.setDigits("1");
        completedSession.setStage("confirm");
        completedSession.setAction("CONFIRMED_AND_SUBMITTED");
        completedSession.setPashupulseSessionId("ivr_sess_comp_101");
        completedSession.setStatus("SUCCESS");
        completedSession.setCaseNumber("CAS-2026-8888");
        completedSession.setCreatedAt(Instant.now());
        dbStore.put(completedSession.getIdempotencyKey(), completedSession);

        // Attempting to initiate a new menu request for already-completed CallSid must be rejected
        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class, () ->
                exotelIVRService.processPassthru(callSid, phone, null, "incoming", "1", null, "menu")
        );
        assertEquals("Exotel call session has already completed.", ex.getMessage());

        // Verify gateway startSession was never called for this completed CallSid
        verify(ivrGatewayService, never()).startSession(any());
    }

    @Test
    void testNewCallSid_MenuRequest_Succeeds() {
        String newCallSid = "call_genuinely_new_99";
        String phone = "9876543210";

        ExotelPassthruResponseDto resp = exotelIVRService.processPassthru(
                newCallSid, phone, null, "incoming", "1", null, "menu"
        );
        assertNotNull(resp);
        assertEquals("SUCCESS", resp.getStatus());
        assertEquals("menu", resp.getStage());
    }
}
