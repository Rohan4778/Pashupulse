package org.pashupulse.modules.exotel;

import org.pashupulse.modules.ivr.IVRGatewayService;
import org.pashupulse.modules.ivr.IVRInputRequest;
import org.pashupulse.modules.ivr.IVRSessionResponseDto;
import org.pashupulse.modules.ivr.IVRSessionStartRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Service orchestrating the Exotel Real IVR Adapter transport layer.
 * Enforces persistent database-backed idempotency per stage, DTMF quote normalization,
 * phone number masking, and seamless translation into the existing PashuPulse IVR FSM.
 */
@Service
public class ExotelIVRService {

    private static final Logger log = LoggerFactory.getLogger(ExotelIVRService.class);

    private static final Set<String> VALID_STAGES = Set.of("menu", "animal", "symptom", "confirm");

    private final ExotelSessionRepository exotelSessionRepository;
    private final IVRGatewayService ivrGatewayService;
    private final ExotelProperties exotelProperties;
    private final Clock clock;

    // In-memory cache used as a lightweight performance cache only.
    // Authoritative idempotency is strictly backed by PostgreSQL (exotelSessionRepository).
    private final Map<String, ExotelPassthruResponseDto> memoryCache = new ConcurrentHashMap<>();

    @Autowired
    public ExotelIVRService(ExotelSessionRepository exotelSessionRepository,
                            IVRGatewayService ivrGatewayService,
                            ExotelProperties exotelProperties) {
        this(exotelSessionRepository, ivrGatewayService, exotelProperties, Clock.systemUTC());
    }

    public ExotelIVRService(ExotelSessionRepository exotelSessionRepository,
                            IVRGatewayService ivrGatewayService,
                            ExotelProperties exotelProperties,
                            Clock clock) {
        this.exotelSessionRepository = exotelSessionRepository;
        this.ivrGatewayService = ivrGatewayService;
        this.exotelProperties = exotelProperties;
        this.clock = clock != null ? clock : Clock.systemUTC();
    }

    /**
     * Backward-compatible overload when stage is omitted (defaults to 'menu').
     */
    @Transactional
    public ExotelPassthruResponseDto processPassthru(String rawCallSid,
                                                    String rawCallFrom,
                                                    String rawCallTo,
                                                    String rawDirection,
                                                    String rawDigits,
                                                    String rawCustomField) {
        return processPassthru(rawCallSid, rawCallFrom, rawCallTo, rawDirection, rawDigits, rawCustomField, "menu");
    }

    /**
     * Processes an inbound Exotel Passthru GET request with explicit multi-stage support.
     * Enforces persistent PostgreSQL idempotency using key 'exotel-<CallSid>-stage-<stage>-<digits>'.
     */
    @Transactional
    public ExotelPassthruResponseDto processPassthru(String rawCallSid,
                                                    String rawCallFrom,
                                                    String rawCallTo,
                                                    String rawDirection,
                                                    String rawDigits,
                                                    String rawCustomField,
                                                    String rawStage) {
        long startTime = System.currentTimeMillis();

        // 1. Validation of mandatory parameters
        if (rawCallSid == null || rawCallSid.isBlank()) {
            throw new IllegalArgumentException("Missing or blank mandatory parameter: CallSid");
        }
        String callSid = rawCallSid.trim();
        if (!callSid.matches("^[a-zA-Z0-9_-]{3,64}$")) {
            throw new IllegalArgumentException("Invalid CallSid format: " + callSid);
        }

        if (rawCallFrom == null || rawCallFrom.isBlank()) {
            throw new IllegalArgumentException("Missing or blank mandatory parameter: CallFrom");
        }
        String normalizedPhone = normalizeCallerPhone(rawCallFrom);
        if (!isValidIndianMobile(normalizedPhone)) {
            throw new IllegalArgumentException("Invalid Indian mobile caller number: " + rawCallFrom);
        }

        if (rawDigits == null || rawDigits.isBlank()) {
            throw new IllegalArgumentException("Missing or blank parameter: digits");
        }
        String normalizedDigits = normalizeDigits(rawDigits);
        if (normalizedDigits.isBlank()) {
            throw new IllegalArgumentException("Empty DTMF digits received");
        }

        // 2. Stage resolution & validation (defaults to 'menu' if omitted)
        String stage = (rawStage != null && !rawStage.isBlank())
                ? rawStage.trim().toLowerCase(Locale.ROOT)
                : "menu";

        if (!VALID_STAGES.contains(stage)) {
            throw new IllegalArgumentException("Unsupported stage: " + rawStage + ". Supported stages are: menu, animal, symptom, confirm.");
        }

        // 3. Persistent Idempotency Check (PostgreSQL 18 is authoritative)
        String idempotencyKey = "exotel-" + callSid + "-stage-" + stage + "-" + normalizedDigits;

        // Check memory cache first as fast path
        ExotelPassthruResponseDto cached = memoryCache.get(idempotencyKey);
        if (cached != null) {
            long elapsed = System.currentTimeMillis() - startTime;
            log.info("EXOTEL_IVR_REQUEST: CallSid={}, Caller={}, Stage={}, Digits={}, Result=ALREADY_EXISTS (memory), ProcessingTimeMs={}",
                    callSid, maskPhone(normalizedPhone), stage, normalizedDigits, elapsed);
            return createDuplicateDto(cached);
        }

        // Check authoritative persistent check in PostgreSQL
        Optional<ExotelCallSession> persistentSessionOpt = exotelSessionRepository.findByIdempotencyKey(idempotencyKey);
        if (persistentSessionOpt.isEmpty() && "menu".equals(stage)) {
            // Backward-compatibility check for legacy key format: exotel-<CallSid>-stage<digits>
            persistentSessionOpt = exotelSessionRepository.findByIdempotencyKey("exotel-" + callSid + "-stage" + normalizedDigits);
        }

        if (persistentSessionOpt.isPresent()) {
            ExotelCallSession existing = persistentSessionOpt.get();
            ExotelPassthruResponseDto resp = new ExotelPassthruResponseDto(
                    "ALREADY_EXISTS",
                    existing.getCallSid(),
                    existing.getIdempotencyKey(),
                    existing.getDigits(),
                    existing.getAction(),
                    existing.getPashupulseSessionId(),
                    "Exotel Passthru request already processed for CallSid: " + existing.getCallSid() + " at stage: " + stage
            );
            resp.setStage(existing.getStage() != null ? existing.getStage() : stage);
            resp.setCaseNumber(existing.getCaseNumber());
            memoryCache.put(idempotencyKey, resp);

            long elapsed = System.currentTimeMillis() - startTime;
            log.info("EXOTEL_IVR_REQUEST: CallSid={}, Caller={}, Stage={}, Digits={}, Result=ALREADY_EXISTS (db), ProcessingTimeMs={}",
                    callSid, maskPhone(normalizedPhone), stage, normalizedDigits, elapsed);
            return resp;
        }

        // 4. Translate stage to the existing PashuPulse IVR FSM
        ExotelPassthruResponseDto response = switch (stage) {
            case "menu" -> handleMenuStage(callSid, normalizedPhone, rawCallTo, rawDirection, rawCustomField, normalizedDigits, idempotencyKey);
            case "animal" -> handleAnimalStage(callSid, normalizedPhone, rawCallTo, rawDirection, rawCustomField, normalizedDigits, idempotencyKey);
            case "symptom" -> handleSymptomStage(callSid, normalizedPhone, rawCallTo, rawDirection, rawCustomField, normalizedDigits, idempotencyKey);
            case "confirm" -> handleConfirmStage(callSid, normalizedPhone, rawCallTo, rawDirection, rawCustomField, normalizedDigits, idempotencyKey);
            default -> throw new IllegalArgumentException("Unsupported stage: " + stage);
        };

        memoryCache.put(idempotencyKey, response);

        long elapsed = System.currentTimeMillis() - startTime;
        log.info("EXOTEL_IVR_REQUEST: CallSid={}, Caller={}, Stage={}, Digits={}, Result={}, ProcessingTimeMs={}",
                callSid, maskPhone(normalizedPhone), stage, normalizedDigits, response.getStatus(), elapsed);

        return response;
    }

    private ExotelPassthruResponseDto handleMenuStage(String callSid, String normalizedPhone, String rawCallTo,
                                                      String rawDirection, String rawCustomField, String normalizedDigits,
                                                      String idempotencyKey) {
        // Prevent completed CallSid reuse
        Optional<ExotelCallSession> latestSessionOpt = exotelSessionRepository.findTopByCallSidOrderByCreatedAtDesc(callSid);
        if (latestSessionOpt.isPresent() && "confirm".equals(latestSessionOpt.get().getStage())) {
            throw new IllegalArgumentException("Exotel call session has already completed.");
        }

        if (!"1".equals(normalizedDigits) && !"2".equals(normalizedDigits)) {
            throw new IllegalArgumentException("Unsupported DTMF digits for menu stage: " + normalizedDigits + ". Expected '1' (Report) or '2' (Status).");
        }

        String action = "1".equals(normalizedDigits) ? "REPORT_DISEASE" : "CHECK_STATUS";

        // Create or attach PashuPulse IVR session in regional language (Marathi default)
        IVRSessionStartRequest startReq = new IVRSessionStartRequest(normalizedPhone, "mr");
        IVRSessionResponseDto sessionDto = ivrGatewayService.startSession(startReq);

        // Advance session state according to the DTMF keypress received from Exotel
        IVRInputRequest inputReq = new IVRInputRequest(sessionDto.getSessionId(), normalizedDigits);
        IVRSessionResponseDto updatedSession = ivrGatewayService.processInput(inputReq);

        // Persist to PostgreSQL (exotel_sessions) with unique constraint
        ExotelCallSession sessionRecord = createSessionRecord(
                idempotencyKey, callSid, normalizedPhone, rawCallTo, rawDirection,
                normalizedDigits, rawCustomField, "menu", action, sessionDto.getSessionId(),
                "SUCCESS", "State: " + updatedSession.getCurrentState() + " | Prompt: " + updatedSession.getPromptText(), null
        );
        exotelSessionRepository.save(sessionRecord);

        ExotelPassthruResponseDto response = new ExotelPassthruResponseDto(
                "SUCCESS", callSid, idempotencyKey, normalizedDigits, action,
                sessionDto.getSessionId(), "Exotel menu stage processed. Linked to IVR session: " + sessionDto.getSessionId()
        );
        response.setStage("menu");
        response.setCurrentState(updatedSession.getCurrentState());
        return response;
    }

    private ExotelPassthruResponseDto handleAnimalStage(String callSid, String normalizedPhone, String rawCallTo,
                                                        String rawDirection, String rawCustomField, String normalizedDigits,
                                                        String idempotencyKey) {
        // Validate digit format
        try {
            int idx = Integer.parseInt(normalizedDigits);
            if (idx <= 0) {
                throw new IllegalArgumentException("Animal index must be positive");
            }
        } catch (NumberFormatException e) {
            throw new IllegalArgumentException("Invalid animal selection digit: " + normalizedDigits);
        }

        // Retrieve active session for this callSid
        ExotelCallSession activeSession = getActiveSessionOrThrow(callSid);
        String sessionId = activeSession.getPashupulseSessionId();

        // Pass animal digit into the existing IVR FSM
        IVRInputRequest inputReq = new IVRInputRequest(sessionId, normalizedDigits);
        IVRSessionResponseDto updatedSession = ivrGatewayService.processInput(inputReq);

        // Ownership validation: If invalid or unowned animal index, FSM remains in ANIMAL_SELECTION
        if ("ANIMAL_SELECTION".equals(updatedSession.getCurrentState())) {
            throw new IllegalArgumentException("Invalid animal selection index: " + normalizedDigits + ". Caller does not own an animal at this index.");
        }

        String action = "SELECT_ANIMAL";
        ExotelCallSession sessionRecord = createSessionRecord(
                idempotencyKey, callSid, normalizedPhone, rawCallTo, rawDirection,
                normalizedDigits, rawCustomField, "animal", action, sessionId,
                "SUCCESS", "Animal selected. Next state: " + updatedSession.getCurrentState(), null
        );
        exotelSessionRepository.save(sessionRecord);

        ExotelPassthruResponseDto response = new ExotelPassthruResponseDto(
                "SUCCESS", callSid, idempotencyKey, normalizedDigits, action,
                sessionId, "Animal selected: " + updatedSession.getSelectedAnimalName()
        );
        response.setStage("animal");
        response.setCurrentState(updatedSession.getCurrentState());
        return response;
    }

    private ExotelPassthruResponseDto handleSymptomStage(String callSid, String normalizedPhone, String rawCallTo,
                                                         String rawDirection, String rawCustomField, String normalizedDigits,
                                                         String idempotencyKey) {
        // Valid symptom choices in IVR are 1 to 6
        if (!normalizedDigits.matches("^[1-6]$")) {
            throw new IllegalArgumentException("Invalid symptom selection digit: " + normalizedDigits + ". Expected digit between 1 and 6.");
        }

        ExotelCallSession activeSession = getActiveSessionOrThrow(callSid);
        String sessionId = activeSession.getPashupulseSessionId();

        // Pass symptom digit into the existing IVR FSM
        IVRInputRequest inputReq = new IVRInputRequest(sessionId, normalizedDigits);
        IVRSessionResponseDto updatedSession = ivrGatewayService.processInput(inputReq);

        if (!"CONFIRMATION".equals(updatedSession.getCurrentState()) && !"EMERGENCY_CONFIRMATION".equals(updatedSession.getCurrentState())) {
            throw new IllegalArgumentException("Invalid symptom selection digit: " + normalizedDigits);
        }

        String action = "SELECT_SYMPTOM";
        ExotelCallSession sessionRecord = createSessionRecord(
                idempotencyKey, callSid, normalizedPhone, rawCallTo, rawDirection,
                normalizedDigits, rawCustomField, "symptom", action, sessionId,
                "SUCCESS", "Symptom selected. Next state: " + updatedSession.getCurrentState(), null
        );
        exotelSessionRepository.save(sessionRecord);

        ExotelPassthruResponseDto response = new ExotelPassthruResponseDto(
                "SUCCESS", callSid, idempotencyKey, normalizedDigits, action,
                sessionId, "Symptom selected: " + (updatedSession.getSelectedSymptoms() != null ? updatedSession.getSelectedSymptoms() : "")
        );
        response.setStage("symptom");
        response.setCurrentState(updatedSession.getCurrentState());
        return response;
    }

    private ExotelPassthruResponseDto handleConfirmStage(String callSid, String normalizedPhone, String rawCallTo,
                                                         String rawDirection, String rawCustomField, String normalizedDigits,
                                                         String idempotencyKey) {
        if (!"1".equals(normalizedDigits) && !"2".equals(normalizedDigits)) {
            throw new IllegalArgumentException("Invalid confirmation digit: " + normalizedDigits + ". Expected '1' (Confirm) or '2' (Cancel).");
        }

        ExotelCallSession activeSession = getActiveSessionOrThrow(callSid);
        String sessionId = activeSession.getPashupulseSessionId();

        // Pass confirmation digit into the existing IVR FSM
        IVRInputRequest inputReq = new IVRInputRequest(sessionId, normalizedDigits);
        IVRSessionResponseDto updatedSession = ivrGatewayService.processInput(inputReq);

        if ("1".equals(normalizedDigits)) {
            // CONFIRM & SUBMIT: existing IVRGatewayService reached SUBMITTING -> DiseaseReportService -> SurveillanceCase
            String caseNumber = updatedSession.getCaseNumber();
            String action = "CONFIRMED_AND_SUBMITTED";

            ExotelCallSession sessionRecord = createSessionRecord(
                    idempotencyKey, callSid, normalizedPhone, rawCallTo, rawDirection,
                    normalizedDigits, rawCustomField, "confirm", action, sessionId,
                    "SUCCESS", "Disease report confirmed. CaseNumber: " + caseNumber, caseNumber
            );
            exotelSessionRepository.save(sessionRecord);

            ExotelPassthruResponseDto response = new ExotelPassthruResponseDto(
                    "SUCCESS", callSid, idempotencyKey, normalizedDigits, action,
                    sessionId, "Official disease report confirmed. Surveillance Case: " + caseNumber
            );
            response.setStage("confirm");
            response.setCurrentState(updatedSession.getCurrentState());
            response.setCaseNumber(caseNumber);
            return response;
        } else {
            // CANCEL: returns to MAIN_MENU; zero cases created
            String action = "CANCELLED";
            ExotelCallSession sessionRecord = createSessionRecord(
                    idempotencyKey, callSid, normalizedPhone, rawCallTo, rawDirection,
                    normalizedDigits, rawCustomField, "confirm", action, sessionId,
                    "CANCELLED", "Report selection cancelled by farmer. Returned to menu.", null
            );
            exotelSessionRepository.save(sessionRecord);

            ExotelPassthruResponseDto response = new ExotelPassthruResponseDto(
                    "CANCELLED", callSid, idempotencyKey, normalizedDigits, action,
                    sessionId, "Report selection cancelled. Returned to main menu. Zero cases created."
            );
            response.setStage("confirm");
            response.setCurrentState(updatedSession.getCurrentState());
            return response;
        }
    }

    private ExotelCallSession getActiveSessionOrThrow(String callSid) {
        ExotelCallSession session = exotelSessionRepository.findTopByCallSidOrderByCreatedAtDesc(callSid)
                .orElseThrow(() -> new IllegalArgumentException("No active Exotel call session found for CallSid: " + callSid + ". The call must start at stage=menu."));
        if ("confirm".equals(session.getStage())) {
            throw new IllegalArgumentException("CallSid " + callSid + " has already completed confirmation stage. No further stages allowed.");
        }

        int timeoutMinutes = (exotelProperties != null && exotelProperties.getSessionTimeoutMinutes() > 0)
                ? exotelProperties.getSessionTimeoutMinutes()
                : 15;
        Duration timeoutDuration = Duration.ofMinutes(timeoutMinutes);
        Instant now = Instant.now(clock);
        if (session.getCreatedAt() != null) {
            Duration age = Duration.between(session.getCreatedAt(), now);
            if (age.compareTo(timeoutDuration) > 0) {
                throw new IllegalArgumentException("Exotel call session has expired.");
            }
        }

        return session;
    }

    private ExotelCallSession createSessionRecord(String idempotencyKey, String callSid, String callerPhone,
                                                  String callTo, String direction, String digits,
                                                  String customField, String stage, String action,
                                                  String sessionId, String status, String responsePayload,
                                                  String caseNumber) {
        ExotelCallSession s = new ExotelCallSession();
        s.setId("ex_sess_" + UUID.randomUUID().toString().substring(0, 8));
        s.setIdempotencyKey(idempotencyKey);
        s.setCallSid(callSid);
        s.setCallerPhone(callerPhone);
        s.setCallTo(callTo != null ? callTo.trim() : null);
        s.setDirection(direction != null ? direction.trim() : "incoming");
        s.setDigits(digits);
        s.setCustomField(customField != null ? customField.trim() : null);
        s.setStage(stage);
        s.setAction(action);
        s.setPashupulseSessionId(sessionId);
        s.setStatus(status);
        s.setResponsePayload(responsePayload);
        s.setCaseNumber(caseNumber);
        s.setCreatedAt(Instant.now(clock));
        s.setUpdatedAt(Instant.now(clock));
        return s;
    }

    private ExotelPassthruResponseDto createDuplicateDto(ExotelPassthruResponseDto cached) {
        ExotelPassthruResponseDto dup = new ExotelPassthruResponseDto(
                "ALREADY_EXISTS",
                cached.getCallSid(),
                cached.getExternalCallId(),
                cached.getNormalizedDigits(),
                cached.getAction(),
                cached.getSessionId(),
                "Exotel Passthru request already processed for CallSid: " + cached.getCallSid()
        );
        dup.setStage(cached.getStage());
        dup.setCurrentState(cached.getCurrentState());
        dup.setCaseNumber(cached.getCaseNumber());
        return dup;
    }

    /**
     * Normalizes Exotel DTMF digits by stripping surrounding double/single quotes and whitespace.
     * e.g. '"1"' -> '1', '1' -> '1', '"2"' -> '2'
     */
    public String normalizeDigits(String rawDigits) {
        if (rawDigits == null) {
            return "";
        }
        String cleaned = rawDigits.trim();
        while ((cleaned.startsWith("\"") && cleaned.endsWith("\"")) ||
               (cleaned.startsWith("'") && cleaned.endsWith("'"))) {
            if (cleaned.length() < 2) {
                break;
            }
            cleaned = cleaned.substring(1, cleaned.length() - 1).trim();
        }
        return cleaned.replace("\"", "").replace("'", "").trim();
    }

    /**
     * Normalizes Indian phone numbers into clean 10-digit mobile numbers.
     * Strips '+91', leading '91' for 12 digits, and leading '0' for 11 digits.
     */
    public String normalizeCallerPhone(String rawPhone) {
        if (rawPhone == null) {
            return "";
        }
        String cleaned = rawPhone.trim().replaceAll("[^0-9+]", "");
        if (cleaned.startsWith("+91")) {
            cleaned = cleaned.substring(3);
        } else if (cleaned.startsWith("91") && cleaned.length() == 12) {
            cleaned = cleaned.substring(2);
        } else if (cleaned.startsWith("0") && cleaned.length() == 11) {
            cleaned = cleaned.substring(1);
        }
        return cleaned;
    }

    public boolean isValidIndianMobile(String phone) {
        return phone != null && phone.matches("^[6-9][0-9]{9}$");
    }

    /**
     * Masks phone number for secure logging (e.g. '9876543210' -> '98****3210').
     */
    public String maskPhone(String phone) {
        if (phone == null || phone.length() < 6) {
            return "****";
        }
        return phone.substring(0, 2) + "****" + phone.substring(phone.length() - 4);
    }

    /**
     * Clears in-memory performance cache (used in tests to simulate application restart).
     */
    public void clearMemoryCache() {
        memoryCache.clear();
    }
}
