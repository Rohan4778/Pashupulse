package org.pashupulse.modules.sms;

import jakarta.validation.Valid;
import org.pashupulse.common.api.ApiResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/sms")
public class SmsController {

    private final SmsGatewayService smsGatewayService;
    private final LocalMockSmsProvider smsProvider;

    public SmsController(SmsGatewayService smsGatewayService, LocalMockSmsProvider smsProvider) {
        this.smsGatewayService = smsGatewayService;
        this.smsProvider = smsProvider;
    }

    @PostMapping("/webhook")
    public ResponseEntity<ApiResponse<SmsResponseDto>> handleIncomingSms(
            @Valid @RequestBody SmsWebhookRequest request) {
        SmsResponseDto response = smsGatewayService.processIncomingSms(request);
        return ResponseEntity.ok(ApiResponse.success("SMS processed successfully", response));
    }

    @GetMapping("/outbox")
    public ResponseEntity<ApiResponse<List<SmsProvider.SmsMessageRecord>>> getOutbox() {
        List<SmsProvider.SmsMessageRecord> outbox = smsProvider.getOutbox();
        return ResponseEntity.ok(ApiResponse.success("Outbox messages retrieved", outbox));
    }
}

