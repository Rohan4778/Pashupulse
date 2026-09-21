package org.pashupulse.modules.risk;

import org.pashupulse.common.api.ApiResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/v1")
public class OfficerDashboardController {

    private final OfficerAnalyticsService analyticsService;
    private final BiosecurityAssessmentService biosecurityService;

    public OfficerDashboardController(OfficerAnalyticsService analyticsService,
                                      BiosecurityAssessmentService biosecurityService) {
        this.analyticsService = analyticsService;
        this.biosecurityService = biosecurityService;
    }

    @GetMapping("/officer/dashboard-summary")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getDashboardSummary() {
        Map<String, Object> summary = analyticsService.getDashboardSummary();
        return ResponseEntity.ok(ApiResponse.success(summary));
    }

    @GetMapping("/gis/risk-zones")
    public ResponseEntity<ApiResponse<List<DistrictRiskZone>>> getGisRiskZones() {
        List<DistrictRiskZone> zones = analyticsService.getDistrictRiskZones();
        return ResponseEntity.ok(ApiResponse.success(zones));
    }

    @GetMapping("/gis/case-markers")
    public ResponseEntity<ApiResponse<List<CaseMarkerDto>>> getGisCaseMarkers() {
        List<CaseMarkerDto> markers = analyticsService.getCaseMarkers();
        return ResponseEntity.ok(ApiResponse.success(markers));
    }

    @GetMapping("/officer/early-warnings")
    public ResponseEntity<ApiResponse<List<EarlyWarningAlertDto>>> getEarlyWarnings() {
        List<EarlyWarningAlertDto> warnings = analyticsService.getEarlyWarnings();
        return ResponseEntity.ok(ApiResponse.success(warnings));
    }

    @PostMapping("/farmers/biosecurity-assessment")
    public ResponseEntity<ApiResponse<BiosecurityAssessmentService.AssessmentResult>> evaluateBiosecurity(
            @RequestBody Map<String, Map<String, Integer>> payload) {
        Map<String, Integer> answers = payload.getOrDefault("answers", Collections.emptyMap());
        BiosecurityAssessmentService.AssessmentResult result = biosecurityService.evaluate(answers);
        return ResponseEntity.ok(ApiResponse.success("Biosecurity assessment evaluated", result));
    }
}
