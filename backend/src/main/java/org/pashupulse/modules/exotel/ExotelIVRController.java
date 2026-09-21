package org.pashupulse.modules.exotel;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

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

    public ExotelIVRController(ExotelIVRService exotelIVRService) {
        this.exotelIVRService = exotelIVRService;
    }

    /**
     * Exotel Passthru applet endpoint.
     * Receives query parameters sent by the Exotel IVR flow, normalizes DTMF digits,
     * and links the call to the PashuPulse IVR session state machine.
     *
     * Returns:
     * - HTTP 200 OK: Exotel routes to success branch.
     * - HTTP 400 Bad Request: Exotel routes to failure branch.
     */
    @GetMapping(value = "/ivr/passthru", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<ExotelPassthruResponseDto> handlePassthru(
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
}

