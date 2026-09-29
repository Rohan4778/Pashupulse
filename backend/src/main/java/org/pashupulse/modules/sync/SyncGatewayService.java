package org.pashupulse.modules.sync;

import org.pashupulse.common.security.SecurityUtils;
import org.pashupulse.modules.animal.Animal;
import org.pashupulse.modules.animal.AnimalRepository;
import org.pashupulse.modules.cases.SurveillanceCase;
import org.pashupulse.modules.cases.SurveillanceCaseRepository;
import org.pashupulse.modules.report.DiseaseReport;
import org.pashupulse.modules.report.DiseaseReportRepository;
import org.pashupulse.modules.report.DiseaseReportResponseDto;
import org.pashupulse.modules.report.DiseaseReportService;
import org.pashupulse.modules.report.SymptomReportRequest;
import org.pashupulse.modules.user.User;
import org.pashupulse.modules.user.UserRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;
import java.util.UUID;

/**
 * SyncGatewayService orchestrates offline report synchronization.
 * It enforces absolute idempotency via clientReportId, validates session authority
 * and animal ownership, and routes directly into the authoritative DiseaseReportService.
 */
@Service
public class SyncGatewayService {

    private final DiseaseReportService diseaseReportService;
    private final DiseaseReportRepository reportRepository;
    private final SurveillanceCaseRepository caseRepository;
    private final AnimalRepository animalRepository;
    private final UserRepository userRepository;

    public SyncGatewayService(DiseaseReportService diseaseReportService,
                              DiseaseReportRepository reportRepository,
                              SurveillanceCaseRepository caseRepository,
                              AnimalRepository animalRepository,
                              UserRepository userRepository) {
        this.diseaseReportService = diseaseReportService;
        this.reportRepository = reportRepository;
        this.caseRepository = caseRepository;
        this.animalRepository = animalRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public SyncReportResponseDto syncReport(SyncDiseaseReportRequest request) {
        if (request.getClientReportId() == null || request.getClientReportId().trim().isBlank()) {
            SyncReportResponseDto rejected = new SyncReportResponseDto();
            rejected.setStatus("REJECTED");
            rejected.setMessage("clientReportId is required for offline synchronization.");
            return rejected;
        }

        String clientReportId = request.getClientReportId().trim();

        // 1. Idempotency Check: Detect duplicate synchronization
        Optional<DiseaseReport> existingReportOpt = reportRepository.findByClientReportId(clientReportId);
        if (existingReportOpt.isPresent()) {
            DiseaseReport existing = existingReportOpt.get();
            Optional<SurveillanceCase> caseOpt = caseRepository.findByCaseNumber(existing.getCaseNumber());

            SyncReportResponseDto duplicateResponse = new SyncReportResponseDto();
            duplicateResponse.setStatus("ALREADY_EXISTS");
            duplicateResponse.setClientReportId(clientReportId);
            duplicateResponse.setReportId(existing.getId());
            duplicateResponse.setCaseNumber(existing.getCaseNumber());
            duplicateResponse.setCaseId(existing.getCaseNumber());
            duplicateResponse.setAnimalId(existing.getAnimalId());
            duplicateResponse.setPriority(caseOpt.map(SurveillanceCase::getPriority).orElse("routine"));
            duplicateResponse.setRiskScore(caseOpt.map(SurveillanceCase::getRiskScore).orElse(50));
            duplicateResponse.setRiskLevel(caseOpt.map(s -> s.getRiskScore() >= 70 ? "HIGH" : (s.getRiskScore() >= 40 ? "MEDIUM" : "LOW")).orElse("MEDIUM"));
            duplicateResponse.setAssignedDoctor(existing.getAssignedVetName() != null ? existing.getAssignedVetName() : "Dr. Sunita Deshmukh");
            duplicateResponse.setSuspectedCondition(caseOpt.map(SurveillanceCase::getSuspectedCondition).orElse("Reported"));
            duplicateResponse.setMessage("Report was previously synchronized. Existing surveillance case retrieved without duplication.");
            return duplicateResponse;
        }

        // 2. Validate Animal Existence
        Optional<Animal> animalOpt = animalRepository.findById(request.getAnimalId());
        if (animalOpt.isEmpty()) {
            SyncReportResponseDto rejected = new SyncReportResponseDto();
            rejected.setStatus("REJECTED");
            rejected.setClientReportId(clientReportId);
            rejected.setAnimalId(request.getAnimalId());
            rejected.setMessage("Animal not found with ID: " + request.getAnimalId() + ". Animal may have been deleted or unregistered.");
            return rejected;
        }

        // 3. Validate Animal Ownership under authenticated session
        if (SecurityUtils.isFarmer()) {
            Optional<UUID> currentUserId = SecurityUtils.getCurrentUserUuid();
            if (currentUserId.isPresent()) {
                Animal animal = animalOpt.get();
                boolean matchesFarmerId = animal.getFarmerId() != null && animal.getFarmerId().equals(currentUserId.get());
                boolean matchesMobile = userRepository.findById(currentUserId.get())
                        .map(u -> u.getMobile() != null && u.getMobile().equals(animal.getOwnerMobile()))
                        .orElse(false);

                if (!matchesFarmerId && !matchesMobile) {
                    SyncReportResponseDto rejected = new SyncReportResponseDto();
                    rejected.setStatus("REJECTED");
                    rejected.setClientReportId(clientReportId);
                    rejected.setAnimalId(request.getAnimalId());
                    rejected.setMessage("Ownership validation failed: You can only report symptoms for your own animals.");
                    return rejected;
                }
            }
        }

        // 4. Delegate to authoritative DiseaseReportService (Deterministic Triage + Surveillance Case creation)
        SymptomReportRequest submitReq = new SymptomReportRequest();
        submitReq.setClientReportId(clientReportId);
        submitReq.setAnimalId(request.getAnimalId());
        submitReq.setSymptoms(request.getSymptoms());
        submitReq.setDescription(request.getDescription());
        submitReq.setVoiceNoteDuration(request.getVoiceNoteDuration());
        submitReq.setPhotoUrl(request.getPhotoUrl());
        submitReq.setLatitude(request.getLatitude());
        submitReq.setLongitude(request.getLongitude());

        DiseaseReportResponseDto triageResponse = diseaseReportService.submitReport(submitReq);

        // 5. Build SYNCED Response
        SyncReportResponseDto syncedResponse = new SyncReportResponseDto();
        syncedResponse.setStatus("SYNCED");
        syncedResponse.setClientReportId(clientReportId);
        syncedResponse.setReportId(triageResponse.getReportId());
        syncedResponse.setCaseNumber(triageResponse.getCaseNumber());
        syncedResponse.setCaseId(triageResponse.getCaseNumber());
        syncedResponse.setAnimalId(request.getAnimalId());
        syncedResponse.setRiskScore(triageResponse.getRiskScore());
        syncedResponse.setRiskLevel(triageResponse.getRiskLevel());
        syncedResponse.setPriority(triageResponse.getPriority());
        syncedResponse.setAssignedDoctor(triageResponse.getAssignedDoctor());
        syncedResponse.setTriageDetails(triageResponse.getAiSuggestion());
        if (triageResponse.getAiSuggestion() != null && !triageResponse.getAiSuggestion().getSuspectedConditions().isEmpty()) {
            syncedResponse.setSuspectedCondition(triageResponse.getAiSuggestion().getSuspectedConditions().get(0).getCondition());
        }
        syncedResponse.setMessage("Report synchronized and triaged successfully.");
        return syncedResponse;
    }

    @Transactional(readOnly = true)
    public Optional<SyncReportResponseDto> checkSyncStatus(String clientReportId) {
        if (clientReportId == null || clientReportId.trim().isBlank()) {
            return Optional.empty();
        }

        Optional<DiseaseReport> reportOpt = reportRepository.findByClientReportId(clientReportId.trim());
        if (reportOpt.isEmpty()) {
            return Optional.empty();
        }

        DiseaseReport r = reportOpt.get();

        // Step 14.5 / MED-02: Tenant Isolation / IDOR protection for sync status
        if (SecurityUtils.isFarmer()) {
            Optional<UUID> currentUserId = SecurityUtils.getCurrentUserUuid();
            if (currentUserId.isEmpty()) {
                currentUserId = SecurityUtils.getCurrentUserId()
                        .flatMap(userRepository::findByMobile)
                        .map(User::getId);
            }
            if (currentUserId.isEmpty() || r.getFarmerId() == null || !r.getFarmerId().equals(currentUserId.get())) {
                throw new AccessDeniedException("You can only access sync status for your own disease reports.");
            }
        }

        Optional<SurveillanceCase> sc = caseRepository.findByCaseNumber(r.getCaseNumber());
        SyncReportResponseDto dto = new SyncReportResponseDto();
        dto.setStatus("ALREADY_EXISTS");
        dto.setClientReportId(r.getClientReportId());
        dto.setReportId(r.getId());
        dto.setCaseNumber(r.getCaseNumber());
        dto.setCaseId(r.getCaseNumber());
        dto.setAnimalId(r.getAnimalId());
        dto.setPriority(sc.map(SurveillanceCase::getPriority).orElse("routine"));
        dto.setRiskScore(sc.map(SurveillanceCase::getRiskScore).orElse(50));
        dto.setRiskLevel(sc.map(s -> s.getRiskScore() >= 70 ? "HIGH" : (s.getRiskScore() >= 40 ? "MEDIUM" : "LOW")).orElse("MEDIUM"));
        dto.setAssignedDoctor(r.getAssignedVetName());
        dto.setSuspectedCondition(sc.map(SurveillanceCase::getSuspectedCondition).orElse("Reported"));
        dto.setMessage("Report is already synchronized.");
        return Optional.of(dto);
    }
}

