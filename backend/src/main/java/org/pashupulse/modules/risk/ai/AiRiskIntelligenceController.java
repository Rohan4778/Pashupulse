package org.pashupulse.modules.risk.ai;

import org.pashupulse.common.api.ApiResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/ai")
public class AiRiskIntelligenceController {

    private final AiRiskIntelligenceService aiService;

    public AiRiskIntelligenceController(AiRiskIntelligenceService aiService) {
        this.aiService = aiService;
    }

    @GetMapping("/risk-predictions")
    public ResponseEntity<ApiResponse<List<AiRiskPredictionDto>>> getAllRiskPredictions() {
        List<AiRiskPredictionDto> predictions = aiService.getAllPredictions();
        return ResponseEntity.ok(ApiResponse.success(predictions));
    }

    @GetMapping("/risk-predictions/{district}")
    public ResponseEntity<ApiResponse<AiRiskPredictionDto>> getRiskPredictionForDistrict(@PathVariable String district) {
        AiRiskPredictionDto prediction = aiService.getPredictionForDistrict(district);
        return ResponseEntity.ok(ApiResponse.success(prediction));
    }
}

