package org.pashupulse.common.api;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/v1")
public class HealthController {

    @GetMapping("/health")
    public ResponseEntity<ApiResponse<Map<String, Object>>> healthCheck() {
        Map<String, Object> health = new HashMap<>();
        health.put("status", "UP");
        health.put("service", "pashupulse-backend");
        health.put("framework", "Spring Boot 3.3.4 (Java 21)");
        health.put("timestamp", Instant.now().toString());

        return ResponseEntity.ok(ApiResponse.success("PashuPulse service is operational", health));
    }
}

