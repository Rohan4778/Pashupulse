package org.pashupulse.modules.sync;

import jakarta.validation.Valid;
import org.pashupulse.common.api.ApiResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/sync")
public class SyncController {

    private final SyncGatewayService syncGatewayService;

    public SyncController(SyncGatewayService syncGatewayService) {
        this.syncGatewayService = syncGatewayService;
    }

    @PostMapping("/disease-reports")
    @PreAuthorize("hasAnyRole('FARMER', 'VET', 'OFFICER', 'ADMIN')")
    public ResponseEntity<ApiResponse<SyncReportResponseDto>> syncDiseaseReport(
            @Valid @RequestBody SyncDiseaseReportRequest request) {

        SyncReportResponseDto response = syncGatewayService.syncReport(request);

        if ("REJECTED".equalsIgnoreCase(response.getStatus())) {
            return ResponseEntity.status(HttpStatus.UNPROCESSABLE_ENTITY)
                    .body(ApiResponse.error(response.getMessage(), response));
        }

        if ("ALREADY_EXISTS".equalsIgnoreCase(response.getStatus())) {
            return ResponseEntity.ok(ApiResponse.success(
                    "Report was already synchronized (idempotent duplicate)", response));
        }

        return ResponseEntity.ok(ApiResponse.success(
                "Report synchronized and triaged successfully", response));
    }

    @GetMapping("/status/{clientReportId}")
    @PreAuthorize("hasAnyRole('FARMER', 'VET', 'OFFICER', 'ADMIN')")
    public ResponseEntity<ApiResponse<SyncReportResponseDto>> getSyncStatus(
            @PathVariable String clientReportId) {

        return syncGatewayService.checkSyncStatus(clientReportId)
                .map(dto -> ResponseEntity.ok(ApiResponse.success("Sync status retrieved", dto)))
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error("No synchronized report found for clientReportId: " + clientReportId)));
    }
}
