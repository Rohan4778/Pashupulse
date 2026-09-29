package org.pashupulse.modules.vet;
import org.pashupulse.common.api.ApiResponse;
import org.pashupulse.modules.lab.LabSample;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/v1")
public class VetOperationsController {
    private final VetOperationsService vetOperationsService;
    public VetOperationsController(VetOperationsService vetOperationsService) {
        this.vetOperationsService = vetOperationsService;
    }
    // 1. Clinical Examination
    @PostMapping("/clinical-examinations")
    public ResponseEntity<ApiResponse<ClinicalExamination>> addExamination(@RequestBody ClinicalExamination exam) {
        ClinicalExamination saved = vetOperationsService.recordClinicalExamination(exam);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Clinical examination recorded", saved));
    }
    @GetMapping("/clinical-examinations")
    public ResponseEntity<ApiResponse<List<ClinicalExamination>>> getExaminations(@RequestParam(required = false) String caseId) {
        List<ClinicalExamination> list = vetOperationsService.getClinicalExaminations(caseId);
        return ResponseEntity.ok(ApiResponse.success(list));
    }
    // 2. Treatment & Prescription
    @PostMapping("/treatments")
    public ResponseEntity<ApiResponse<Treatment>> addTreatment(@RequestBody Treatment treatment) {
        Treatment saved = vetOperationsService.recordTreatment(treatment);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Treatment prescription recorded", saved));
    }
    @GetMapping("/treatments")
    public ResponseEntity<ApiResponse<List<Treatment>>> getTreatments(@RequestParam(required = false) String caseId) {
        List<Treatment> list = vetOperationsService.getTreatments(caseId);
        return ResponseEntity.ok(ApiResponse.success(list));
    }
    // 3. Lab Sample Collection
    @PostMapping("/lab-samples")
    public ResponseEntity<ApiResponse<LabSample>> addLabSample(@RequestBody LabSample sample) {
        LabSample saved = vetOperationsService.recordLabSample(sample);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Laboratory sample logged under cold-chain custody", saved));
    }
    @GetMapping("/lab-samples")
    public ResponseEntity<ApiResponse<List<LabSample>>> getLabSamples(@RequestParam(required = false) String caseId) {
        List<LabSample> list = vetOperationsService.getLabSamples(caseId);
        return ResponseEntity.ok(ApiResponse.success(list));
    }
}
   