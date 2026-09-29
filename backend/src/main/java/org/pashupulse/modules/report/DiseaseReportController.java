package org.pashupulse.modules.report;

import jakarta.validation.Valid;
import org.pashupulse.common.api.ApiResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/disease-reports")
public class DiseaseReportController {

    private final DiseaseReportService reportService;

    public DiseaseReportController(DiseaseReportService reportService) {
        this.reportService = reportService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<DiseaseReportResponseDto>> submitReport(@Valid @RequestBody SymptomReportRequest request) {
        DiseaseReportResponseDto response = reportService.submitReport(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Emergency symptom report triaged successfully", response));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<DiseaseReport>>> getAllReports() {
        List<DiseaseReport> reports = reportService.getAllReports();
        return ResponseEntity.ok(ApiResponse.success(reports));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<DiseaseReportResponseDto>> getReportById(@PathVariable String id) {
        DiseaseReportResponseDto response = reportService.getReportById(id);
        return ResponseEntity.ok(ApiResponse.success(response));
    }
}

