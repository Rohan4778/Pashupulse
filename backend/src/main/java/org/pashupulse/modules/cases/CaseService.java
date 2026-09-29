package org.pashupulse.modules.cases;

import org.pashupulse.common.exception.ResourceNotFoundException;
import org.pashupulse.common.security.SecurityUtils;
import org.pashupulse.modules.animal.AnimalRepository;
import org.pashupulse.modules.animal.PassportTimeline;
import org.pashupulse.modules.animal.PassportTimelineRepository;
import org.pashupulse.modules.user.User;
import org.pashupulse.modules.user.UserRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class CaseService {

    private final SurveillanceCaseRepository caseRepository;
    private final CaseWorkflowService caseWorkflowService;
    private final AnimalRepository animalRepository;
    private final UserRepository userRepository;
    private final PassportTimelineRepository timelineRepository;

    public CaseService(SurveillanceCaseRepository caseRepository,
                       CaseWorkflowService caseWorkflowService,
                       AnimalRepository animalRepository,
                       UserRepository userRepository,
                       PassportTimelineRepository timelineRepository) {
        this.caseRepository = caseRepository;
        this.caseWorkflowService = caseWorkflowService;
        this.animalRepository = animalRepository;
        this.userRepository = userRepository;
        this.timelineRepository = timelineRepository;
    }

    public List<SurveillanceCase> getAllCases() {
        if (SecurityUtils.isFarmer()) {
            Optional<UUID> currentUserId = SecurityUtils.getCurrentUserUuid();
            if (currentUserId.isPresent()) {
                Optional<User> userOpt = userRepository.findById(currentUserId.get());
                if (userOpt.isPresent()) {
                    return caseRepository.findByFarmerMobileOrderByReportDateDesc(userOpt.get().getMobile());
                }
            }
        }
        return caseRepository.findAllByOrderByReportDateDesc();
    }

    public SurveillanceCase getCaseById(String id) {
        SurveillanceCase sc = caseRepository.findById(id)
                .or(() -> caseRepository.findByCaseNumber(id))
                .orElseThrow(() -> new ResourceNotFoundException("Case not found with ID: " + id));

        if (SecurityUtils.isFarmer()) {
            Optional<UUID> currentUserId = SecurityUtils.getCurrentUserUuid();
            if (currentUserId.isPresent()) {
                Optional<User> userOpt = userRepository.findById(currentUserId.get());
                if (userOpt.isPresent() && !userOpt.get().getMobile().equals(sc.getFarmerMobile())) {
                    throw new AccessDeniedException("You do not have permission to access this case record.");
                }
            }
        }

        return sc;
    }

    @Transactional
    public SurveillanceCase updateCaseStatus(String id, String status, String clinicalNotes) {
        if (SecurityUtils.isFarmer()) {
            throw new AccessDeniedException("Farmers are not authorized to update clinical case status.");
        }
        SurveillanceCase sc = getCaseById(id);
        caseWorkflowService.validateTransition(sc.getStatus(), status);

        sc.setStatus(status.trim().toLowerCase());
        if (clinicalNotes != null && !clinicalNotes.isBlank()) {
            sc.setClinicalNotes(clinicalNotes);
        }

        // If case is resolved, update associated animal health status to recovered
        if ("resolved".equalsIgnoreCase(status) && sc.getAnimalId() != null) {
            animalRepository.findById(sc.getAnimalId()).ifPresent(animal -> {
                animal.setHealthStatus("recovered");
                animalRepository.save(animal);
            });

            PassportTimeline timeline = new PassportTimeline();
            timeline.setId("tml_" + System.currentTimeMillis());
            timeline.setAnimalId(sc.getAnimalId());
            timeline.setDate(LocalDate.now());
            timeline.setTitle("Case Resolved (" + sc.getCaseNumber() + ")");
            timeline.setType("treatment");
            timeline.setDescription("Case successfully resolved. Clinical notes: " + (clinicalNotes != null ? clinicalNotes : "Treatment protocol completed."));
            timeline.setActor(sc.getAssignedDoctor() != null ? sc.getAssignedDoctor() : "Attending Veterinary Officer");
            timeline.setStatusBadge("RESOLVED");
            timelineRepository.save(timeline);
        }

        return caseRepository.save(sc);
    }
}

