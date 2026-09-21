package org.pashupulse.modules.advisory.rag;

import org.pashupulse.common.api.ApiResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/advisory")
public class AdvisoryIntelligenceController {

    private final AdvisoryGenerationService advisoryGenerationService;
    private final org.pashupulse.modules.user.UserRepository userRepository;

    public AdvisoryIntelligenceController(
            AdvisoryGenerationService advisoryGenerationService,
            org.pashupulse.modules.user.UserRepository userRepository) {
        this.advisoryGenerationService = advisoryGenerationService;
        this.userRepository = userRepository;
    }

    @PostMapping("/farmer")
    @PreAuthorize("hasAnyRole('FARMER', 'VET', 'OFFICER', 'ADMIN')")
    public ResponseEntity<ApiResponse<GeneratedAdvisoryDto>> generateFarmerAdvisory(
            @RequestBody AdvisoryContext context,
            Authentication authentication) {

        if (authentication != null && hasRole(authentication, "ROLE_FARMER")) {
            context.setCallerMobile(resolveCallerMobile(authentication));
        }

        GeneratedAdvisoryDto advisory = advisoryGenerationService.generateFarmerAdvisory(context);
        return ResponseEntity.ok(ApiResponse.success("Farmer advisory generated successfully", advisory));
    }

    @PostMapping("/vet")
    @PreAuthorize("hasAnyRole('VET', 'OFFICER', 'ADMIN')")
    public ResponseEntity<ApiResponse<GeneratedAdvisoryDto>> generateVetSummary(
            @RequestBody VetAdvisoryRequest request,
            Authentication authentication) {

        String callerMobile = resolveCallerMobile(authentication);
        GeneratedAdvisoryDto summary = advisoryGenerationService.generateVetSummary(
                request.getCaseId(), request.getLanguage(), callerMobile);
        return ResponseEntity.ok(ApiResponse.success("Vet clinical summary generated successfully", summary));
    }

    @PostMapping("/officer")
    @PreAuthorize("hasAnyRole('OFFICER', 'ADMIN')")
    public ResponseEntity<ApiResponse<GeneratedAdvisoryDto>> generateOfficerAdvisory(
            @RequestBody OfficerAdvisoryRequest request) {

        GeneratedAdvisoryDto advisory = advisoryGenerationService.generateOfficerAdvisory(
                request.getDistrict(), request.getLanguage(), request.getContainmentRadiusKm(), request.getSurveillanceRadiusKm());
        return ResponseEntity.ok(ApiResponse.success("District surveillance advisory generated successfully", advisory));
    }

    @GetMapping("/case/{caseId}")
    @PreAuthorize("hasAnyRole('FARMER', 'VET', 'OFFICER', 'ADMIN')")
    public ResponseEntity<ApiResponse<GeneratedAdvisoryDto>> getCaseAdvisory(
            @PathVariable String caseId,
            Authentication authentication) {

        boolean isFarmer = authentication != null && hasRole(authentication, "ROLE_FARMER");
        String callerMobile = resolveCallerMobile(authentication);

        GeneratedAdvisoryDto advisory = advisoryGenerationService.getAdvisoryByCaseId(caseId, callerMobile, isFarmer);
        return ResponseEntity.ok(ApiResponse.success("Case advisory retrieved successfully", advisory));
    }

    private String resolveCallerMobile(Authentication authentication) {
        if (authentication == null || authentication.getName() == null) {
            return null;
        }
        String principal = authentication.getName();
        try {
            java.util.UUID userId = java.util.UUID.fromString(principal);
            return userRepository.findById(userId)
                    .map(org.pashupulse.modules.user.User::getMobile)
                    .orElse(principal);
        } catch (IllegalArgumentException e) {
            return userRepository.findByMobile(principal)
                    .map(org.pashupulse.modules.user.User::getMobile)
                    .orElse(principal);
        }
    }

    @GetMapping("/disease/{disease}")
    @PreAuthorize("hasAnyRole('FARMER', 'VET', 'OFFICER', 'ADMIN')")
    public ResponseEntity<ApiResponse<KnowledgeChunk>> getDiseaseGuidance(
            @PathVariable String disease,
            @RequestParam(required = false, defaultValue = "FARMER") String role,
            @RequestParam(required = false, defaultValue = "en") String language) {

        KnowledgeChunk guidance = advisoryGenerationService.getDiseaseGuidance(disease, role, language);
        return ResponseEntity.ok(ApiResponse.success("Disease guidance retrieved successfully", guidance));
    }

    private boolean hasRole(Authentication authentication, String role) {
        return authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals(role));
    }

    public static class VetAdvisoryRequest {
        private String caseId;
        private String language = "en";

        public VetAdvisoryRequest() {}

        public String getCaseId() { return caseId; }
        public void setCaseId(String caseId) { this.caseId = caseId; }

        public String getLanguage() { return language; }
        public void setLanguage(String language) { this.language = language; }
    }

    public static class OfficerAdvisoryRequest {
        private String district;
        private String language = "en";
        private Double containmentRadiusKm;
        private Double surveillanceRadiusKm;

        public OfficerAdvisoryRequest() {}

        public String getDistrict() { return district; }
        public void setDistrict(String district) { this.district = district; }

        public String getLanguage() { return language; }
        public void setLanguage(String language) { this.language = language; }

        public Double getContainmentRadiusKm() { return containmentRadiusKm; }
        public void setContainmentRadiusKm(Double containmentRadiusKm) { this.containmentRadiusKm = containmentRadiusKm; }

        public Double getSurveillanceRadiusKm() { return surveillanceRadiusKm; }
        public void setSurveillanceRadiusKm(Double surveillanceRadiusKm) { this.surveillanceRadiusKm = surveillanceRadiusKm; }
    }
}
