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
import org.pashupulse.modules.ai.gemini.GeminiApiException;
import org.pashupulse.modules.ai.dto.SymptomAssessmentContext;
import org.pashupulse.modules.ai.dto.StructuredSymptomAssessment;
import org.pashupulse.modules.ai.dto.PossibleConditionDto;
import org.pashupulse.modules.triage.SuspectedConditionDto;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.pashupulse.modules.ai.audit.AiAuditLog;
import org.pashupulse.modules.ai.audit.AiAuditLogRepository;

import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.Random;
import java.util.Set;
import java.util.UUID;
import java.util.regex.Pattern;

@Service
public class DiseaseReportService {

    private static final Logger log = LoggerFactory.getLogger(DiseaseReportService.class);

    private static final Pattern SUSPICIOUS_SECRET_PATTERN = Pattern.compile(
            "(?i)[\"']?(key|token|password|secret|authorization|bearer|jwt)[\"']?\\s*[:=]"
    );
    private static final Pattern SECRET_PATTERN = Pattern.compile(
            "(?i)[\"']?(key|token|password|secret|authorization|bearer|jwt)[\"']?\\s*[:=]\\s*['\"]?([a-zA-Z0-9_\\-\\.~]+)['\"]?"
    );
    private static final Pattern URL_KEY_PATTERN = Pattern.compile("(?i)[?&]key=[^&\\s]+");
    private static final Pattern BEARER_PATTERN = Pattern.compile("(?i)Bearer\\s+[a-zA-Z0-9_\\-\\.~]+");

    private final DiseaseReportRepository reportRepository;
    private final SurveillanceCaseRepository caseRepository;
    private final AnimalRepository animalRepository;
    private final PassportTimelineRepository timelineRepository;
    private final DeterministicTriageEngine triageEngine;
    private final UserRepository userRepository;
    private final GeminiAiProvider geminiAiProvider;
    private final AiAuditLogRepository auditLogRepository;
    private final ObjectMapper objectMapper;

    public DiseaseReportService(DiseaseReportRepository reportRepository,
                                SurveillanceCaseRepository caseRepository,
                                AnimalRepository animalRepository,
                                PassportTimelineRepository timelineRepository,
                                DeterministicTriageEngine triageEngine,
                                UserRepository userRepository) {
        this(reportRepository, caseRepository, animalRepository, timelineRepository, triageEngine, userRepository, null, null, null);
    }

    public DiseaseReportService(DiseaseReportRepository reportRepository,
                                SurveillanceCaseRepository caseRepository,
                                AnimalRepository animalRepository,
                                PassportTimelineRepository timelineRepository,
                                DeterministicTriageEngine triageEngine,
                                UserRepository userRepository,
                                GeminiAiProvider geminiAiProvider) {
        this(reportRepository, caseRepository, animalRepository, timelineRepository, triageEngine, userRepository, geminiAiProvider, null, null);
    }

    @Autowired
    public DiseaseReportService(DiseaseReportRepository reportRepository,
                                SurveillanceCaseRepository caseRepository,
                                AnimalRepository animalRepository,
                                PassportTimelineRepository timelineRepository,
                                DeterministicTriageEngine triageEngine,
                                UserRepository userRepository,
                                @Autowired(required = false) GeminiAiProvider geminiAiProvider,
                                @Autowired(required = false) AiAuditLogRepository auditLogRepository,
                                @Autowired(required = false) ObjectMapper objectMapper) {
        this.reportRepository = reportRepository;
        this.caseRepository = caseRepository;
        this.animalRepository = animalRepository;
        this.timelineRepository = timelineRepository;
        this.triageEngine = triageEngine;
        this.userRepository = userRepository;
        this.geminiAiProvider = geminiAiProvider;
        this.auditLogRepository = auditLogRepository;
        this.objectMapper = objectMapper != null ? objectMapper : new ObjectMapper();
    }

    // DEMO SEED DISABLED — do not auto-seed surveillance cases on startup
    // @PostConstruct
    @Transactional
    public void seedInitialCases() {
        if (false) { // disabled — was: caseRepository.count() == 0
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

        List<SuspectedConditionDto> deterministicConditions = triageResult.getSuspectedConditions() != null
                ? new ArrayList<>(triageResult.getSuspectedConditions())
                : new ArrayList<>();
        String deterministicZoonotic = triageResult.getZoonoticWarning();

        String assessmentSource = "DETERMINISTIC_FALLBACK";
        String aiProvider = "DETERMINISTIC_FALLBACK";
        String aiModel = "deterministic-rules-v1.0";

        Long aiLatencyMs = null;
        String auditStatus = "FALLBACK";
        String rawGeminiResponse = null;
        String auditErrorType = null;
        String auditErrorMessage = null;
        Long auditLatencyMs = null;
        int auditAttempts = 1;
        int auditRetries = 0;
        String failureCategory = null;

        // 2. Attempt Real Gemini AI Assessment if online and configured
        if (geminiAiProvider != null && geminiAiProvider.isAvailable()) {
            long geminiCallStart = System.currentTimeMillis();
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

                if (aiAssessment != null) {
                    auditAttempts = aiAssessment.getAttemptCount();
                    auditRetries = aiAssessment.getRetryCount();
                    aiLatencyMs = aiAssessment.getLatencyMs() > 0 ? aiAssessment.getLatencyMs() : (System.currentTimeMillis() - geminiCallStart);
                    auditLatencyMs = aiAssessment.getTotalLatencyMs() > 0 ? aiAssessment.getTotalLatencyMs() : aiLatencyMs;
                    auditStatus = "SUCCESS";
                    rawGeminiResponse = sanitizeModelResponse(aiAssessment.getRawResponseJson(), aiAssessment);

                    assessmentSource = "AI_GEMINI";
                    aiProvider = "GEMINI";
                    aiModel = aiAssessment.getAiModel() != null ? aiAssessment.getAiModel() : geminiAiProvider.getModelVersion();

                    triageResult.setAssessmentSource(assessmentSource);
                    triageResult.setAiProvider(aiProvider);
                    triageResult.setAiModel(aiModel);
                    triageResult.setConfidence(aiAssessment.getConfidence() != null ? aiAssessment.getConfidence() : "Moderate");
                    triageResult.setOverallAssessment(aiAssessment.getOverallAssessment());
                    triageResult.setReasoning(aiAssessment.getReasoning());
                    triageResult.setVeterinaryReviewRequired(aiAssessment.isVeterinaryReviewRequired());
                    triageResult.setDisclaimer(aiAssessment.getDisclaimer());

                    // Safe merge of differential conditions:
                    // Preserve deterministic conditions at front; append unique Gemini conditions.
                    List<SuspectedConditionDto> mergedConditions = new ArrayList<>(deterministicConditions);
                    Set<String> seenConditions = new HashSet<>();
                    for (SuspectedConditionDto scDto : deterministicConditions) {
                        if (scDto != null && scDto.getCondition() != null && !scDto.getCondition().isBlank()) {
                            seenConditions.add(scDto.getCondition().trim().toLowerCase(Locale.ROOT));
                            seenConditions.add(normalizeConditionKey(scDto.getCondition()));
                        }
                    }

                    if (aiAssessment.getPossibleConditions() != null) {
                        for (PossibleConditionDto pc : aiAssessment.getPossibleConditions()) {
                            if (pc != null && pc.getCondition() != null && !pc.getCondition().isBlank()) {
                                String rawTrimmed = pc.getCondition().trim();
                                String lowerKey = rawTrimmed.toLowerCase(Locale.ROOT);
                                String normKey = normalizeConditionKey(rawTrimmed);
                                if (!seenConditions.contains(lowerKey) && !seenConditions.contains(normKey)) {
                                    seenConditions.add(lowerKey);
                                    seenConditions.add(normKey);
                                    mergedConditions.add(new SuspectedConditionDto(rawTrimmed, pc.getLikelihood(), pc.getReason()));
                                }
                            }
                        }
                    }
                    triageResult.setSuspectedConditions(mergedConditions);

                    // Strictly preserve deterministic zoonotic warning
                    triageResult.setZoonoticWarning(deterministicZoonotic);

                    if (aiAssessment.getRecommendedChecks() != null && !aiAssessment.getRecommendedChecks().isEmpty()) {
                        triageResult.setRecommendedChecks(aiAssessment.getRecommendedChecks());
                    }
                    if (aiAssessment.getBiosecurityActions() != null && !aiAssessment.getBiosecurityActions().isEmpty()) {
                        triageResult.setSuggestedActions(aiAssessment.getBiosecurityActions());
                    }

                    // Urgency safety rule:
                    // Deterministic triage sets minimum floor (critical > urgent > routine).
                    // Gemini may escalate urgency, but must NEVER downgrade deterministic urgency.
                    int detRank = getDeterministicPriorityRank(triageResult.getPriority());
                    int gemRank = getGeminiPriorityRank(aiAssessment.getUrgency());
                    int finalRank = Math.max(detRank, gemRank);
                    String finalPriority = rankToPriority(finalRank);

                    triageResult.setPriority(finalPriority);
                    if ("critical".equals(finalPriority)) {
                        triageResult.setRiskLevel("CRITICAL");
                        triageResult.setRiskScore(Math.max(88, triageResult.getRiskScore()));
                    } else if ("urgent".equals(finalPriority)) {
                        if (!"CRITICAL".equals(triageResult.getRiskLevel())) {
                            triageResult.setRiskLevel("HIGH");
                        }
                        triageResult.setRiskScore(Math.max(68, triageResult.getRiskScore()));
                    } else {
                        triageResult.setRiskLevel(triageResult.getRiskScore() >= 50 ? "MEDIUM" : "LOW");
                    }
                }
            } catch (Exception ex) {
                log.warn("[DiseaseReportService] Gemini assessment failed, falling back safely to deterministic rules: {}", ex.getMessage());
                auditStatus = "FAILED";
                auditLatencyMs = System.currentTimeMillis() - geminiCallStart;
                auditErrorType = ex.getClass().getSimpleName();
                auditErrorMessage = sanitizeErrorMessage(ex.getMessage());
                aiLatencyMs = null;
                if (ex instanceof GeminiApiException gEx && gEx.getErrorCategory() != null) {
                    failureCategory = gEx.getErrorCategory().name();
                } else {
                    failureCategory = "UNEXPECTED";
                }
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

        // Phase 2: Persist safety-resolved AI assessment fields
        report.setOverallAssessment(triageResult.getOverallAssessment());
        report.setConfidence(triageResult.getConfidence());
        report.setRiskScore(triageResult.getRiskScore());
        report.setPriority(triageResult.getPriority());
        report.setAiLatencyMs(aiLatencyMs);

        try {
            if (triageResult.getSuspectedConditions() != null) {
                report.setPossibleConditionsJson(objectMapper.writeValueAsString(triageResult.getSuspectedConditions()));
            }
            if (triageResult.getRecommendedChecks() != null) {
                report.setRecommendedChecksJson(objectMapper.writeValueAsString(triageResult.getRecommendedChecks()));
            }
            if (triageResult.getSuggestedActions() != null) {
                report.setBiosecurityActionsJson(objectMapper.writeValueAsString(triageResult.getSuggestedActions()));
            }
        } catch (Exception ex) {
            log.error("[DiseaseReportService] Failed to serialize AI conditions/checks/actions to JSON: {}", ex.getMessage());
        }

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

        // Primary condition resolution:
        // Prioritize first deterministic condition; if empty, fallback to first valid Gemini condition;
        // if both empty, leave null safely without exception.
        String primaryCondition = null;
        if (!deterministicConditions.isEmpty() && deterministicConditions.get(0) != null && deterministicConditions.get(0).getCondition() != null && !deterministicConditions.get(0).getCondition().isBlank()) {
            primaryCondition = deterministicConditions.get(0).getCondition();
        } else if (triageResult.getSuspectedConditions() != null && !triageResult.getSuspectedConditions().isEmpty()) {
            for (SuspectedConditionDto scDto : triageResult.getSuspectedConditions()) {
                if (scDto != null && scDto.getCondition() != null && !scDto.getCondition().isBlank()) {
                    primaryCondition = scDto.getCondition();
                    break;
                }
            }
        }
        sc.setSuspectedCondition(primaryCondition);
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

        // 6b. Persist dedicated AI Audit Log (with strict PII and secret sanitization)
        if (auditLogRepository != null) {
            try {
                AiAuditLog auditLog = new AiAuditLog();
                auditLog.setId("audit_" + UUID.randomUUID().toString());
                auditLog.setReportId(savedReport.getId());
                auditLog.setCaseId(caseNumber);
                auditLog.setProvider(aiProvider);
                auditLog.setModel(aiModel);
                auditLog.setAssessmentSource(assessmentSource);
                auditLog.setStatus(auditStatus);
                auditLog.setTimestamp(Instant.now());
                auditLog.setLatencyMs(auditLatencyMs);
                auditLog.setInputMetadata(buildSafeInputMetadata(animal, request, auditAttempts, auditRetries, failureCategory));
                auditLog.setRawResponseJson(rawGeminiResponse);
                auditLog.setErrorType(auditErrorType);
                auditLog.setErrorMessage(auditErrorMessage);
                auditLogRepository.save(auditLog);
            } catch (Exception auditEx) {
                log.error("[DiseaseReportService] Failed to persist AI audit log: {}", auditEx.getMessage());
            }
        }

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
        response.setAiLatencyMs(aiLatencyMs);

        return response;
    }

    public List<DiseaseReport> getAllReports() {
        if (SecurityUtils.isFarmer()) {
            Optional<UUID> currentUserId = SecurityUtils.getCurrentUserUuid();
            if (currentUserId.isPresent()) {
                return reportRepository.findByFarmerId(currentUserId.get());
            }
            return List.of();
        }
        return reportRepository.findAllByOrderByReportDateDesc();
    }

    int getDeterministicPriorityRank(String priority) {
        if (priority == null) return 1;
        return switch (priority.toLowerCase(Locale.ROOT).trim()) {
            case "critical" -> 3;
            case "urgent" -> 2;
            default -> 1;
        };
    }

    int getGeminiPriorityRank(String urgency) {
        if (urgency == null) return 0;
        return switch (urgency.toLowerCase(Locale.ROOT).trim()) {
            case "critical" -> 3;
            case "urgent" -> 2;
            case "routine" -> 1;
            default -> 0;
        };
    }

    String rankToPriority(int rank) {
        return switch (rank) {
            case 3 -> "critical";
            case 2 -> "urgent";
            default -> "routine";
        };
    }

    String normalizeConditionKey(String condition) {
        if (condition == null) return "";
        return condition.toLowerCase(Locale.ROOT)
                .replaceAll("\\([^)]*\\)", "")
                .replaceAll("^suspected\\s+", "")
                .replaceAll("[^a-z0-9]", "")
                .trim();
    }

    public DiseaseReportResponseDto getReportById(String id) {
        DiseaseReport report = reportRepository.findById(id)
                .or(() -> reportRepository.findByCaseNumber(id))
                .orElseThrow(() -> new ResourceNotFoundException("Disease report not found with id: " + id));

        if (SecurityUtils.isFarmer()) {
            Optional<UUID> currentUserId = SecurityUtils.getCurrentUserUuid();
            if (currentUserId.isEmpty() || report.getFarmerId() == null || !report.getFarmerId().equals(currentUserId.get())) {
                throw new AccessDeniedException("You can only access your own disease reports.");
            }
        }

        return mapToResponseDto(report);
    }

    public DiseaseReportResponseDto mapToResponseDto(DiseaseReport report) {
        if (report == null) return null;
        DiseaseReportResponseDto dto = new DiseaseReportResponseDto();
        dto.setReportId(report.getId());
        dto.setCaseNumber(report.getCaseNumber());
        dto.setStatus(report.getStatus());
        dto.setRiskScore(report.getRiskScore() != null ? report.getRiskScore() : 50);
        dto.setRiskLevel(deriveRiskLevel(report.getPriority(), report.getRiskScore()));
        dto.setPriority(report.getPriority() != null ? report.getPriority() : "routine");
        dto.setAssignedDoctor(report.getAssignedVetName() != null ? report.getAssignedVetName() : "Dr. Sunita Deshmukh");
        dto.setClientReportId(report.getClientReportId());
        dto.setAssessmentSource(report.getAssessmentSource() != null ? report.getAssessmentSource() : "DETERMINISTIC_FALLBACK");
        dto.setAiProvider(report.getAiProvider() != null ? report.getAiProvider() : "DETERMINISTIC_FALLBACK");
        dto.setAiModel(report.getAiModel() != null ? report.getAiModel() : "deterministic-rules-v1.0");
        dto.setConfidence(report.getConfidence() != null ? report.getConfidence() : "Moderate");
        dto.setOverallAssessment(report.getOverallAssessment());
        dto.setReasoning(report.getVetNotes());
        dto.setAiLatencyMs(report.getAiLatencyMs());

        TriageResultDto triage = new TriageResultDto();
        triage.setAssessmentSource(dto.getAssessmentSource());
        triage.setAiProvider(dto.getAiProvider());
        triage.setAiModel(dto.getAiModel());
        triage.setConfidence(dto.getConfidence());
        triage.setOverallAssessment(dto.getOverallAssessment());
        triage.setReasoning(dto.getReasoning());
        triage.setPriority(dto.getPriority());
        triage.setRiskScore(dto.getRiskScore());
        triage.setRiskLevel(dto.getRiskLevel());

        if (report.getPossibleConditionsJson() != null && !report.getPossibleConditionsJson().isBlank()) {
            try {
                List<SuspectedConditionDto> conditions = objectMapper.readValue(
                        report.getPossibleConditionsJson(),
                        new TypeReference<List<SuspectedConditionDto>>() {}
                );
                triage.setSuspectedConditions(conditions);
            } catch (Exception e) {
                log.warn("[DiseaseReportService] Failed to deserialize possibleConditionsJson for report {}: {}", report.getId(), e.getMessage());
            }
        }
        if (report.getRecommendedChecksJson() != null && !report.getRecommendedChecksJson().isBlank()) {
            try {
                List<String> checks = objectMapper.readValue(
                        report.getRecommendedChecksJson(),
                        new TypeReference<List<String>>() {}
                );
                triage.setRecommendedChecks(checks);
            } catch (Exception e) {
                log.warn("[DiseaseReportService] Failed to deserialize recommendedChecksJson: {}", e.getMessage());
            }
        }
        if (report.getBiosecurityActionsJson() != null && !report.getBiosecurityActionsJson().isBlank()) {
            try {
                List<String> actions = objectMapper.readValue(
                        report.getBiosecurityActionsJson(),
                        new TypeReference<List<String>>() {}
                );
                triage.setSuggestedActions(actions);
            } catch (Exception e) {
                log.warn("[DiseaseReportService] Failed to deserialize biosecurityActionsJson: {}", e.getMessage());
            }
        }

        dto.setAiSuggestion(triage);
        return dto;
    }

    private String deriveRiskLevel(String priority, Integer riskScore) {
        if ("critical".equalsIgnoreCase(priority)) return "CRITICAL";
        if ("urgent".equalsIgnoreCase(priority)) return "HIGH";
        if (riskScore != null && riskScore >= 50) return "MEDIUM";
        return "LOW";
    }

    private String buildSafeInputMetadata(Animal animal, SymptomReportRequest request) {
        return buildSafeInputMetadata(animal, request, 1, 0, null);
    }

    private String buildSafeInputMetadata(Animal animal, SymptomReportRequest request, int attempts, int retries, String failureCategory) {
        Map<String, Object> meta = new LinkedHashMap<>();
        meta.put("species", animal != null ? animal.getType() : "unknown");
        if (animal != null && animal.getBreed() != null) meta.put("breed", animal.getBreed());
        if (animal != null && animal.getAge() != null) meta.put("age", animal.getAge());
        if (animal != null && animal.getGender() != null) meta.put("gender", animal.getGender());
        if (request != null && request.getSymptoms() != null) meta.put("symptoms", request.getSymptoms());
        if (request != null && request.getDescription() != null) meta.put("description", request.getDescription());
        if (animal != null && animal.getVillage() != null) meta.put("district_region", animal.getVillage());
        meta.put("attempts", attempts);
        meta.put("retries", retries);
        if (failureCategory != null) {
            meta.put("failure_category", failureCategory);
        }
        try {
            return objectMapper.writeValueAsString(meta);
        } catch (Exception e) {
            return "{\"species\":\"" + (animal != null ? animal.getType() : "unknown") + "\"}";
        }
    }

    private String sanitizeModelResponse(String rawJson, StructuredSymptomAssessment assessment) {
        if (rawJson == null || rawJson.isBlank()) {
            return serializeSafeAssessment(assessment);
        }
        // If raw JSON contains suspicious credential/secret patterns, fall back to safe structured representation
        if (SUSPICIOUS_SECRET_PATTERN.matcher(rawJson).find() || URL_KEY_PATTERN.matcher(rawJson).find() || BEARER_PATTERN.matcher(rawJson).find()) {
            return serializeSafeAssessment(assessment);
        }
        String sanitized = scrubSecrets(rawJson);
        try {
            objectMapper.readTree(sanitized);
            return sanitized;
        } catch (Exception ex) {
            return serializeSafeAssessment(assessment);
        }
    }

    private String serializeSafeAssessment(StructuredSymptomAssessment assessment) {
        if (assessment == null) return null;
        try {
            Map<String, Object> safeMap = new LinkedHashMap<>();
            safeMap.put("overallAssessment", assessment.getOverallAssessment());
            safeMap.put("confidence", assessment.getConfidence());
            safeMap.put("urgency", assessment.getUrgency());
            safeMap.put("possibleConditions", assessment.getPossibleConditions());
            safeMap.put("recommendedChecks", assessment.getRecommendedChecks());
            safeMap.put("biosecurityActions", assessment.getBiosecurityActions());
            safeMap.put("reasoning", assessment.getReasoning());
            return objectMapper.writeValueAsString(safeMap);
        } catch (Exception e) {
            return null;
        }
    }

    private String scrubSecrets(String text) {
        if (text == null) return null;
        String clean = URL_KEY_PATTERN.matcher(text).replaceAll("?key=[REDACTED]");
        clean = BEARER_PATTERN.matcher(clean).replaceAll("Bearer [REDACTED]");
        clean = SECRET_PATTERN.matcher(clean).replaceAll("$1=[REDACTED]");
        return clean;
    }

    private String sanitizeErrorMessage(String error) {
        if (error == null) return null;
        return scrubSecrets(error);
    }
}

