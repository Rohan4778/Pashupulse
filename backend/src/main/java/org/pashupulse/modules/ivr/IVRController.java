package org.pashupulse.modules.ivr;

import jakarta.validation.Valid;
import org.pashupulse.common.api.ApiResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/ivr")
@PreAuthorize("hasAnyRole('OFFICER', 'ADMIN')")
public class IVRController {

    private final IVRGatewayService ivrGatewayService;

    public IVRController(IVRGatewayService ivrGatewayService) {
        this.ivrGatewayService = ivrGatewayService;
    }

    @PostMapping("/session/start")
    public ResponseEntity<ApiResponse<IVRSessionResponseDto>> startSession(
            @Valid @RequestBody IVRSessionStartRequest request) {
        IVRSessionResponseDto response = ivrGatewayService.startSession(request);
        return ResponseEntity.ok(ApiResponse.success("IVR session initiated successfully", response));
    }

    @PostMapping("/session/input")
    public ResponseEntity<ApiResponse<IVRSessionResponseDto>> processInput(
            @Valid @RequestBody IVRInputRequest request) {
        IVRSessionResponseDto response = ivrGatewayService.processInput(request);
        return ResponseEntity.ok(ApiResponse.success("IVR input processed successfully", response));
    }

    @PostMapping("/session/end")
    public ResponseEntity<ApiResponse<String>> endSession(@RequestParam String sessionId) {
        ivrGatewayService.endSession(sessionId);
        return ResponseEntity.ok(ApiResponse.success("IVR session ended successfully", "CALL_TERMINATED"));
    }

    @PreAuthorize("hasAnyRole('OFFICER', 'ADMIN')")
    @GetMapping("/session/{sessionId}")
    public ResponseEntity<ApiResponse<IVRSessionResponseDto>> getSession(@PathVariable String sessionId) {
        IVRSessionResponseDto response = ivrGatewayService.getSessionDto(sessionId);
        return ResponseEntity.ok(ApiResponse.success("IVR session retrieved", response));
    }

    @PostMapping("/webhook")
    public ResponseEntity<ApiResponse<IVRSessionResponseDto>> handleWebhook(
            @RequestBody IVRWebhookRequest webhookRequest) {
        IVRSessionResponseDto response = ivrGatewayService.processWebhook(webhookRequest);
        return ResponseEntity.ok(ApiResponse.success("Webhook event processed", response));
    }
}

