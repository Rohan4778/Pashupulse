package org.pashupulse.modules.cases;

import org.pashupulse.common.api.ApiResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/cases")
public class CaseController {

    private final CaseService caseService;

    public CaseController(CaseService caseService) {
        this.caseService = caseService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<SurveillanceCase>>> getAllCases() {
        List<SurveillanceCase> cases = caseService.getAllCases();
        return ResponseEntity.ok(ApiResponse.success(cases));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<SurveillanceCase>> getCaseById(@PathVariable String id) {
        SurveillanceCase sc = caseService.getCaseById(id);
        return ResponseEntity.ok(ApiResponse.success(sc));
    }

    @PreAuthorize("hasAnyRole('VET', 'OFFICER', 'ADMIN')")
    @PatchMapping("/{id}/status")
    public ResponseEntity<ApiResponse<SurveillanceCase>> updateStatus(
            @PathVariable String id,
            @RequestBody Map<String, String> payload) {
        String status = payload.get("status");
        String notes = payload.get("clinicalNotes");
        SurveillanceCase updated = caseService.updateCaseStatus(id, status, notes);
        return ResponseEntity.ok(ApiResponse.success("Case status updated successfully", updated));
    }
}

