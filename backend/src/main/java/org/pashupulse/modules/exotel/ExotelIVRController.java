package org.pashupulse.modules.exotel;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Dedicated REST controller receiving inbound Exotel Passthru GET requests.
 * Evaluates HTTP status codes for Exotel branch routing and provides
 * structured JSON diagnostics for PashuPulse monitoring.
 */
@RestController
@RequestMapping("/api/v1/exotel")
public class ExotelIVRController {

    private final ExotelIVRService exotelIVRService;
    private final ExotelProperties exotelProperties;

    public ExotelIVRController(ExotelIVRService exotelIVRService, ExotelProperties exotelProperties) {
        this.exotelIVRService = exotelIVRService;
        this.exotelProperties = exotelProperties;
    }

    /**
     * Exotel Passthru applet endpoint.
     * Receives query parameters sent by the Exotel IVR flow, normalizes DTMF digits,
     * and links the call to the PashuPulse IVR session state machine.
     *
     * Returns:
     * - HTTP 200 OK: Exotel routes to success branch.
     * - HTTP 400 Bad Request: Exotel routes to failure branch.
     * - HTTP 401 Unauthorized: Missing, invalid, or unconfigured webhook token.
     */
    @GetMapping(value = "/ivr/passthru", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<ExotelPassthruResponseDto> handlePassthru(
            @RequestHeader(name = "X-Exotel-Token", required = false) String presentedToken,
            @RequestParam(name = "CallSid", required = false) String callSid,
            @RequestParam(name = "callSid", required = false) String fallbackCallSid,
            @RequestParam(name = "CallFrom", required = false) String callFrom,
            @RequestParam(name = "From", required = false) String fallbackFrom,
            @RequestParam(name = "callFrom", required = false) String fallbackLowerCallFrom,
            @RequestParam(name = "CallTo", required = false) String callTo,
            @RequestParam(name = "To", required = false) String fallbackTo,
            @RequestParam(name = "callTo", required = false) String fallbackLowerCallTo,
            @RequestParam(name = "Direction", required = false) String direction,
            @RequestParam(name = "direction", required = false) String fallbackDirection,
            @RequestParam(name = "digits", required = false) String digits,
            @RequestParam(name = "Digits", required = false) String capitalDigits,
            @RequestParam(name = "CustomField", required = false) String customField,
            @RequestParam(name = "customField", required = false) String fallbackCustomField,
            @RequestParam(name = "stage", required = false) String stage,
            @RequestParam(name = "Stage", required = false) String capitalStage) {

        String effectiveCallSid = (callSid != null && !callSid.isBlank()) ? callSid : fallbackCallSid;
        String effectiveCaller = (callFrom != null && !callFrom.isBlank()) ? callFrom
                : ((fallbackFrom != null && !fallbackFrom.isBlank()) ? fallbackFrom : fallbackLowerCallFrom);
        String effectiveTo = (callTo != null && !callTo.isBlank()) ? callTo
                : ((fallbackTo != null && !fallbackTo.isBlank()) ? fallbackTo : fallbackLowerCallTo);
        String effectiveDirection = (direction != null && !direction.isBlank()) ? direction : fallbackDirection;
        String effectiveDigits = (digits != null && !digits.isBlank()) ? digits : capitalDigits;
        String effectiveCustomField = (customField != null && !customField.isBlank()) ? customField : fallbackCustomField;
        String effectiveStage = (stage != null && !stage.isBlank()) ? stage : capitalStage;

        if (!isWebhookAuthorized(presentedToken)) {
            ExotelPassthruResponseDto errorDto = new ExotelPassthruResponseDto(
                    "UNAUTHORIZED",
                    effectiveCallSid != null ? effectiveCallSid : "UNKNOWN",
                    null,
                    effectiveDigits,
                    "UNKNOWN",
                    null,
                    "Unauthorized Exotel webhook request"
            );
            errorDto.setStage(effectiveStage != null ? effectiveStage : "menu");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(errorDto);
        }

        try {
            ExotelPassthruResponseDto response = exotelIVRService.processPassthru(
                    effectiveCallSid,
                    effectiveCaller,
                    effectiveTo,
                    effectiveDirection,
                    effectiveDigits,
                    effectiveCustomField,
                    effectiveStage
            );
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            ExotelPassthruResponseDto errorDto = new ExotelPassthruResponseDto(
                    "ERROR",
                    effectiveCallSid != null ? effectiveCallSid : "UNKNOWN",
                    null,
                    effectiveDigits,
                    "UNKNOWN",
                    null,
                    e.getMessage()
            );
            errorDto.setStage(effectiveStage != null ? effectiveStage : "menu");
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(errorDto);
        }
    }

    /**
     * Health check endpoint confirming the Exotel IVR adapter is operational.
     */
    @GetMapping(value = "/health", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<Map<String, Object>> health() {
        Map<String, Object> resp = new LinkedHashMap<>();
        resp.put("status", "UP");
        resp.put("service", "pashupulse-exotel-ivr-adapter");
        resp.put("mode", "REAL_EXOTEL_TRANSPORT");
        resp.put("transport", "HTTP_PASSTHRU");
        resp.put("timestamp", Instant.now().toString());
        return ResponseEntity.ok(resp);
    }

    private boolean isWebhookAuthorized(String presentedToken) {
        String configuredToken = exotelProperties != null ? exotelProperties.getWebhookToken() : null;
        if (configuredToken == null || configuredToken.isBlank()) {
            return false; // Fail closed if webhook token is not configured in the application environment
        }
        if (presentedToken == null || presentedToken.isBlank()) {
            return false;
        }
        byte[] a = presentedToken.getBytes(StandardCharsets.UTF_8);
        byte[] b = configuredToken.getBytes(StandardCharsets.UTF_8);
        return MessageDigest.isEqual(a, b);
    }
}

