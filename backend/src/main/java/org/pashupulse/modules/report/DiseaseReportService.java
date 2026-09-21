package org.pashupulse.modules.report;

import jakarta.annotation.PostConstruct;
import org.pashupulse.common.exception.ResourceNotFoundException;
import org.pashupulse.modules.animal.Animal;
import org.pashupulse.modules.animal.AnimalRepository;
import org.pashupulse.modules.animal.PassportTimeline;
import org.pashupulse.modules.animal.PassportTimelineRepository;
import org.pashupulse.modules.cases.SurveillanceCase;
import org.pashupulse.modules.cases.SurveillanceCaseRepository;
import org.pashupulse.modules.triage.DeterministicTriageEngine;
import org.pashupulse.modules.triage.TriageResultDto;
import org.pashupulse.common.security.SecurityUtils;
import org.pashupulse.modules.user.UserRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import org.pashupulse.modules.ai.gemini.GeminiAiProvider;
import org.pashupulse.modules.ai.dto.SymptomAssessmentContext;
import org.pashupulse.modules.ai.dto.StructuredSymptomAssessment;
import org.pashupulse.modules.ai.dto.PossibleConditionDto;
import org.pashupulse.modules.triage.SuspectedConditionDto;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.Random;
import java.util.UUID;

@Service
public class DiseaseReportService {

    private static final Logger log = LoggerFactory.getLogger(DiseaseReportService.class);

    private final DiseaseReportRepository reportRepository;
    private final SurveillanceCaseRepository caseRepository;
    private final AnimalRepository animalRepository;
    private final PassportTimelineRepository timelineRepository;
    private final DeterministicTriageEngine triageEngine;
    private final UserRepository userRepository;
    private final GeminiAiProvider geminiAiProvider;

    public DiseaseReportService(DiseaseReportRepository reportRepository,
                                SurveillanceCaseRepository caseRepository,
                                AnimalRepository animalRepository,
                                PassportTimelineRepository timelineRepository,
                                DeterministicTriageEngine triageEngine,
                                UserRepository userRepository) {
        this(reportRepository, caseRepository, animalRepository, timelineRepository, triageEngine, userRepository, null);
    }

    @Autowired
    public DiseaseReportService(DiseaseReportRepository reportRepository,
                                SurveillanceCaseRepository caseRepository,
                                AnimalRepository animalRepository,
                                PassportTimelineRepository timelineRepository,
                                DeterministicTriageEngine triageEngine,
                                UserRepository userRepository,
                                @Autowired(required = false) GeminiAiProvider geminiAiProvider) {
        this.reportRepository = reportRepository;
        this.caseRepository = caseRepository;
        this.animalRepository = animalRepository;
        this.timelineRepository = timelineRepository;
        this.triageEngine = triageEngine;
        this.userRepository = userRepository;
        this.geminiAiProvider = geminiAiProvider;
    }

    @PostConstruct
    @Transactional
    public void seedInitialCases() {
        if (caseRepository.count() == 0) {
            // Case 1: CAS-1055 (Sonu - Goat - Orf)
            SurveillanceCase c1 = new SurveillanceCase();
            c1.setId("CAS-1055");
            c1.setCaseNumber("CAS-1055");
            c1.setAnimalId("anm_4");
            c1.setAnimalName("Sonu (सोनू)");
            c1.setAnimalType("goat");
            c1.setBreed("Osmanabadi");
            c1.setAge("2 Years");
            c1.setTagId("IN-MH-552910");
            c1.setFarmerName("Ramesh Patil");
            c1.setFarmerMobile("9876543210");
            c1.setVillage("Shirwal (Golegaon Road)");
            c1.setDistrict("Satara");
            c1.setSymptoms("notEating, fever, skinProblem");
            c1.setDescription("Loss of appetite since yesterday. High fever detected, with nodular scabs around lips and muzzle.");
            c1.setReportDate(LocalDate.parse("2026-09-01"));
            c1.setStatus("pending");
            c1.setPriority("urgent");
            c1.setAssignedDoctor("Dr. Sunita Deshmukh");
            c1.setRiskScore(75);
            c1.setSuspectedCondition("Contagious Ecthyma (Orf)");
            caseRepository.save(c1);

            // Case 2: CAS-1042 (Laxmi - Buffalo - Foot abscess)
            SurveillanceCase c2 = new SurveillanceCase();
            c2.setId("CAS-1042");
            c2.setCaseNumber("CAS-1042");
            c2.setAnimalId("anm_2");
            c2.setAnimalName("Laxmi (लक्ष्मी)");
            c2.setAnimalType("buffalo");
            c2.setBreed("Murrah");
            c2.setAge("5 Years");
            c2.setTagId("IN-MH-920184");
            c2.setFarmerName("Ramesh Patil");
            c2.setFarmerMobile("9876543210");
            c2.setVillage("Shirwal");
            c2.setDistrict("Satara");
            c2.setSymptoms("difficultyWalking, weakness");
            c2.setDescription("Limping on right hind limb. Swelling and heat around the interdigital space.");
            c2.setReportDate(LocalDate.parse("2026-08-27"));
            c2.setStatus("under_review");
            c2.setPriority("routine");
            c2.setAssignedDoctor("Dr. Sunita Deshmukh");
            c2.setClinicalNotes("Sole punctured by sharp gravel. Cleaned, debrided, and dressed with povidone iodine.");
            c2.setRiskScore(55);
            c2.setSuspectedCondition("Interdigital Necrobacillosis (Foot Rot)");
            caseRepository.save(c2);

            // Case 3: CAS-1060 (Manik - Deoni Bull - FMD)
            SurveillanceCase c3 = new SurveillanceCase();
            c3.setId("CAS-1060");
            c3.setCaseNumber("CAS-1060");
            c3.setAnimalId("anm_3");
            c3.setAnimalName("Bheema (भीमा)");
            c3.setAnimalType("cow");
            c3.setBreed("Khillari");
            c3.setAge("3 Years");
            c3.setTagId("IN-MH-338291");
            c3.setFarmerName("Santosh Jadhav");
            c3.setFarmerMobile("9876543220");
            c3.setVillage("Malkapur");
            c3.setDistrict("Satara");
            c3.setSymptoms("notEating, fever, cough");
            c3.setDescription("High fever, profuse frothy salivation, oral vesicles. Suspected index FMD case.");
            c3.setReportDate(LocalDate.parse("2026-08-30"));
            c3.setStatus("escalated");
            c3.setPriority("critical");
            c3.setAssignedDoctor("Dr. Sunita Deshmukh (LDO)");
            c3.setRiskScore(92);
            c3.setSuspectedCondition("Foot and Mouth Disease (FMD)");
            caseRepository.save(c3);
        }
    }

    @Transactional
    public DiseaseReportResponseDto submitReport(SymptomReportRequest request) {
        Animal animal = animalRepository.findById(request.getAnimalId())
                .orElseThrow(() -> new ResourceNotFoundException("Animal not found with id: " + request.getAnimalId()));

        if (SecurityUtils.isFarmer()) {
            Optional<UUID> currentUserId = SecurityUtils.getCurrentUserUuid();
            if (currentUserId.isPresent()) {
                boolean matchesFarmerId = animal.getFarmerId() != null && animal.getFarmerId().equals(currentUserId.get());
                boolean matchesMobile = userRepository.findById(currentUserId.get())
                        .map(u -> u.getMobile() != null && u.getMobile().equals(animal.getOwnerMobile()))
                        .orElse(false);
                if (!matchesFarmerId && !matchesMobile) {
                    throw new AccessDeniedException("You can only report symptoms for your own animals.");
                }
            }
        }

        String caseNumber = "CAS-" + (1000 + new Random().nextInt(9000));
        LocalDate today = LocalDate.now();

        // 1. Run Deterministic Triage Engine as authoritative safety & offline baseline
        TriageResultDto triageResult = triageEngine.evaluate(
                animal.getType(),
                request.getSymptoms(),
                request.getDescription()
        );
        triageResult.setAssessmentSource("DETERMINISTIC_FALLBACK");
        triageResult.setAiProvider("DETERMINISTIC_FALLBACK");
        triageResult.setAiModel("deterministic-rules-v1.0");

        String assessmentSource = "DETERMINISTIC_FALLBACK";
        String aiProvider = "DETERMINISTIC_FALLBACK";
        String aiModel = "deterministic-rules-v1.0";

        // 2. Attempt Real Gemini AI Assessment if online and configured
        if (geminiAiProvider != null && geminiAiProvider.isAvailable()) {
            try {
                SymptomAssessmentContext ctx = new SymptomAssessmentContext();
                ctx.setSpecies(animal.getType());
                ctx.setBreed(animal.getBreed());
                ctx.setAge(animal.getAge());
                ctx.setGender(animal.getGender());
                ctx.setSymptoms(request.getSymptoms());
                ctx.setDescription(request.getDescription());
                ctx.setDistrict(animal.getVillage() != null ? animal.getVillage() : "Satara");
                ctx.setVoiceNoteDuration(request.getVoiceNoteDuration());

                StructuredSymptomAssessment aiAssessment = geminiAiProvider.assessSymptoms(ctx);

                if (aiAssessment != null && aiAssessment.getPossibleConditions() != null && !aiAssessment.getPossibleConditions().isEmpty()) {
                    assessmentSource = "AI_GEMINI";
                    aiProvider = "GEMINI";
                    aiModel = aiAssessment.getAiModel();

                    triageResult.setAssessmentSource(assessmentSource);
                    triageResult.setAiProvider(aiProvider);
                    triageResult.setAiModel(aiModel);
                    triageResult.setConfidence(aiAssessment.getConfidence());
                    triageResult.setOverallAssessment(aiAssessment.getOverallAssessment());
                    triageResult.setReasoning(aiAssessment.getReasoning());
                    triageResult.setVeterinaryReviewRequired(aiAssessment.isVeterinaryReviewRequired());
                    triageResult.setDisclaimer(aiAssessment.getDisclaimer());

                    // Map structured conditions
                    List<SuspectedConditionDto> condList = new ArrayList<>();
                    for (PossibleConditionDto pc : aiAssessment.getPossibleConditions()) {
                        condList.add(new SuspectedConditionDto(pc.getCondition(), pc.getLikelihood(), pc.getReason()));
                    }
                    triageResult.setSuspectedConditions(condList);

                    if (aiAssessment.getRecommendedChecks() != null && !aiAssessment.getRecommendedChecks().isEmpty()) {
                        triageResult.setRecommendedChecks(aiAssessment.getRecommendedChecks());
                    }
                    if (aiAssessment.getBiosecurityActions() != null && !aiAssessment.getBiosecurityActions().isEmpty()) {
                        triageResult.setSuggestedActions(aiAssessment.getBiosecurityActions());
                    }

                    // Urgency mapping
                    String urg = aiAssessment.getUrgency() != null ? aiAssessment.getUrgency().toLowerCase(java.util.Locale.ROOT) : "routine";
                    if ("critical".equals(urg)) {
                        triageResult.setPriority("critical");
                        triageResult.setRiskLevel("CRITICAL");
                        triageResult.setRiskScore(Math.max(88, triageResult.getRiskScore()));
                    } else if ("urgent".equals(urg)) {
                        triageResult.setPriority("urgent");
                        triageResult.setRiskLevel("HIGH");
                        triageResult.setRiskScore(Math.max(68, triageResult.getRiskScore()));
                    } else {
                        triageResult.setPriority("routine");
                        triageResult.setRiskLevel(triageResult.getRiskScore() >= 50 ? "MEDIUM" : "LOW");
                    }
                }
            } catch (Exception ex) {
                log.warn("[DiseaseReportService] Gemini assessment failed, falling back safely to deterministic rules: {}", ex.getMessage());
                // Fallback remains active
            }
        }

        // 3. Persist Disease Report
        DiseaseReport report = new DiseaseReport();
        report.setId("rep_" + System.currentTimeMillis());
        report.setCaseNumber(caseNumber);
        report.setAnimalId(animal.getId());
        report.setAnimalName(animal.getName());
        report.setAnimalType(animal.getType());
        report.setSymptoms(String.join(", ", request.getSymptoms()));
        report.setDescription(request.getDescription());
        report.setVoiceNoteDuration(request.getVoiceNoteDuration());
        report.setReportDate(today);
        report.setStatus("pending");
        report.setAssignedVetName("Dr. Sunita Deshmukh");
        report.setAssignedVetMobile("9876543211");
        report.setVetNotes(triageResult.getReasoning() != null ? triageResult.getReasoning() : "Report received. Veterinary dispensary doctor notified.");
        report.setLatitude(request.getLatitude());
        report.setLongitude(request.getLongitude());
        report.setAiProvider(aiProvider);
        report.setAiModel(aiModel);
        report.setAssessmentSource(assessmentSource);

        if (request.getClientReportId() != null && !request.getClientReportId().isBlank()) {
            report.setClientReportId(request.getClientReportId().trim());
        }

        if (SecurityUtils.isFarmer()) {
            SecurityUtils.getCurrentUserUuid().ifPresent(report::setFarmerId);
        } else if (animal.getFarmerId() != null) {
            report.setFarmerId(animal.getFarmerId());
        }

        DiseaseReport savedReport = reportRepository.save(report);

        // 4. Mark Animal as 'sick'
        animal.setHealthStatus("sick");
        animalRepository.save(animal);

        // 5. Create official SurveillanceCase
        SurveillanceCase sc = new SurveillanceCase();
        sc.setId(caseNumber);
        sc.setCaseNumber(caseNumber);
        sc.setAnimalId(animal.getId());
        sc.setAnimalName(animal.getName());
        sc.setAnimalType(animal.getType());
        sc.setBreed(animal.getBreed());
        sc.setAge(animal.getAge());
        sc.setTagId(animal.getTagId());
        sc.setFarmerName(animal.getOwnerName());
        sc.setFarmerMobile(animal.getOwnerMobile());
        sc.setVillage(animal.getVillage());
        sc.setDistrict("Satara");
        sc.setSymptoms(String.join(", ", request.getSymptoms()));
        sc.setDescription(request.getDescription());
        sc.setPhotoUrl(animal.getPhotoUrl());
        sc.setReportDate(today);
        sc.setStatus("pending");
        sc.setPriority(triageResult.getPriority());
        sc.setAssignedDoctor("Dr. Sunita Deshmukh");
        sc.setRiskScore(triageResult.getRiskScore());
        sc.setAiProvider(aiProvider);
        sc.setAiModel(aiModel);
        sc.setAssessmentSource(assessmentSource);

        if (!triageResult.getSuspectedConditions().isEmpty()) {
            sc.setSuspectedCondition(triageResult.getSuspectedConditions().get(0).getCondition());
        }
        sc.setLatitude(savedReport.getLatitude() != null ? savedReport.getLatitude() : 18.1528);
        sc.setLongitude(savedReport.getLongitude() != null ? savedReport.getLongitude() : 74.0289);
        caseRepository.save(sc);

        // 6. Append to Animal Passport Timeline
        PassportTimeline timeline = new PassportTimeline();
        timeline.setId("tml_" + System.currentTimeMillis());
        timeline.setAnimalId(animal.getId());
        timeline.setDate(today);
        timeline.setTitle("Symptom Report Filed (" + caseNumber + ")");
        timeline.setType("symptom");
        timeline.setDescription("Symptoms reported: " + String.join(", ", request.getSymptoms()) + ". Priority: " + triageResult.getPriority());
        timeline.setActor("Livestock Owner (" + animal.getOwnerName() + ")");
        timeline.setStatusBadge(triageResult.getPriority().toUpperCase(java.util.Locale.ROOT));
        timelineRepository.save(timeline);

        // 7. Build Response DTO with AI Metadata
        DiseaseReportResponseDto response = new DiseaseReportResponseDto();
        response.setReportId(savedReport.getId());
        response.setCaseNumber(caseNumber);
        response.setStatus(savedReport.getStatus());
        response.setRiskScore(triageResult.getRiskScore());
        response.setRiskLevel(triageResult.getRiskLevel());
        response.setPriority(triageResult.getPriority());
        response.setAssignedDoctor("Dr. Sunita Deshmukh");
        response.setClientReportId(savedReport.getClientReportId());
        response.setAiSuggestion(triageResult);
        response.setAssessmentSource(assessmentSource);
        response.setAiProvider(aiProvider);
        response.setAiModel(aiModel);
        response.setConfidence(triageResult.getConfidence());
        response.setOverallAssessment(triageResult.getOverallAssessment());
        response.setReasoning(triageResult.getReasoning());
        response.setDisclaimer(triageResult.getDisclaimer());

        return response;
    }

    public List<DiseaseReport> getAllReports() {
        if (SecurityUtils.isFarmer()) {
            Optional<UUID> currentUserId = SecurityUtils.getCurrentUserUuid();
            if (currentUserId.isPresent()) {
                List<DiseaseReport> byId = reportRepository.findByFarmerId(currentUserId.get());
                if (!byId.isEmpty()) {
                    return byId;
                }
            }
        }
        return reportRepository.findAllByOrderByReportDateDesc();
    }
}

