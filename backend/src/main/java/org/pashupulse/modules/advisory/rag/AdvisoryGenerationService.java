package org.pashupulse.modules.advisory.rag;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.pashupulse.common.exception.ResourceNotFoundException;
import org.pashupulse.modules.cases.SurveillanceCase;
import org.pashupulse.modules.cases.SurveillanceCaseRepository;
import org.pashupulse.modules.risk.ai.AiRiskIntelligenceService;
import org.pashupulse.modules.risk.ai.AiRiskPredictionDto;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.*;

@Service
public class AdvisoryGenerationService {

    private static final org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(AdvisoryGenerationService.class);

    private final KnowledgeRetriever knowledgeRetriever;
    private final LocalGroundedAdvisoryProvider localAdvisoryProvider;
    private final org.pashupulse.modules.ai.gemini.GeminiAiProvider geminiAiProvider;
    private final AdvisorySafetyValidator safetyValidator;
    private final RagAdvisoryRepository ragAdvisoryRepository;
    private final SurveillanceCaseRepository caseRepository;
    private final AiRiskIntelligenceService riskIntelligenceService;
    private final ObjectMapper objectMapper;

    public AdvisoryGenerationService(
            KnowledgeRetriever knowledgeRetriever,
            AiAdvisoryProvider advisoryProvider,
            AdvisorySafetyValidator safetyValidator,
            RagAdvisoryRepository ragAdvisoryRepository,
            SurveillanceCaseRepository caseRepository,
            AiRiskIntelligenceService riskIntelligenceService,
            ObjectMapper objectMapper) {
        this.knowledgeRetriever = knowledgeRetriever;
        this.localAdvisoryProvider = (advisoryProvider instanceof LocalGroundedAdvisoryProvider l) ? l : new LocalGroundedAdvisoryProvider(safetyValidator);
        this.geminiAiProvider = (advisoryProvider instanceof org.pashupulse.modules.ai.gemini.GeminiAiProvider g) ? g : null;
        this.safetyValidator = safetyValidator;
        this.ragAdvisoryRepository = ragAdvisoryRepository;
        this.caseRepository = caseRepository;
        this.riskIntelligenceService = riskIntelligenceService;
        this.objectMapper = objectMapper;
    }

    @org.springframework.beans.factory.annotation.Autowired
    public AdvisoryGenerationService(
            KnowledgeRetriever knowledgeRetriever,
            @org.springframework.beans.factory.annotation.Qualifier("localGroundedAdvisoryProvider") LocalGroundedAdvisoryProvider localAdvisoryProvider,
            @org.springframework.beans.factory.annotation.Autowired(required = false) org.pashupulse.modules.ai.gemini.GeminiAiProvider geminiAiProvider,
            AdvisorySafetyValidator safetyValidator,
            RagAdvisoryRepository ragAdvisoryRepository,
            SurveillanceCaseRepository caseRepository,
            AiRiskIntelligenceService riskIntelligenceService,
            ObjectMapper objectMapper) {
        this.knowledgeRetriever = knowledgeRetriever;
        this.localAdvisoryProvider = localAdvisoryProvider;
        this.geminiAiProvider = geminiAiProvider;
        this.safetyValidator = safetyValidator;
        this.ragAdvisoryRepository = ragAdvisoryRepository;
        this.caseRepository = caseRepository;
        this.riskIntelligenceService = riskIntelligenceService;
        this.objectMapper = objectMapper;
    }

    @Transactional
    public GeneratedAdvisoryDto generateFarmerAdvisory(AdvisoryContext context) {
        final AdvisoryContext ctx = context != null ? context : new AdvisoryContext();
        ctx.setTargetRole("FARMER");

        if (ctx.getCaseId() != null && !ctx.getCaseId().isBlank()) {
            SurveillanceCase sc = caseRepository.findById(ctx.getCaseId())
                    .orElseThrow(() -> new ResourceNotFoundException("Case not found: " + ctx.getCaseId()));

            // RBAC Case Ownership Check for Farmers
            if (ctx.getCallerMobile() != null && !ctx.getCallerMobile().isBlank()) {
                if (!ctx.getCallerMobile().equals(sc.getFarmerMobile())) {
                    throw new AccessDeniedException("Access Denied: You cannot request or view an advisory for another farmer's livestock case.");
                }
            }

            enrichContextFromCase(ctx, sc);
        }

        List<KnowledgeChunk> evidence = knowledgeRetriever.retrieveEvidence(ctx);
        if (evidence.isEmpty()) {
            evidence = List.of(knowledgeRetriever.getSafeFallback("FARMER", ctx.getLanguage()));
        }

        GeneratedAdvisoryDto dto;
        if (geminiAiProvider != null && geminiAiProvider.isAvailable()) {
            try {
                dto = geminiAiProvider.generateFarmerAdvisory(ctx, evidence);
            } catch (Exception ex) {
                log.warn("[AdvisoryGenerationService] Gemini farmer advisory failed, falling back to local grounded provider: {}", ex.getMessage());
                dto = localAdvisoryProvider.generateFarmerAdvisory(ctx, evidence);
            }
        } else {
            dto = localAdvisoryProvider.generateFarmerAdvisory(ctx, evidence);
        }
        dto = safetyValidator.validateAndSanitize(dto);

        persistAdvisory(dto);
        return dto;
    }

    @Transactional
    public GeneratedAdvisoryDto generateVetSummary(String caseId, String language, String callerMobile) {
        SurveillanceCase sc = caseRepository.findById(caseId)
                .orElseThrow(() -> new ResourceNotFoundException("Case not found: " + caseId));

        AdvisoryContext context = new AdvisoryContext();
        context.setCaseId(caseId);
        context.setTargetRole("VET");
        context.setLanguage(language != null ? language : "en");
        enrichContextFromCase(context, sc);

        List<KnowledgeChunk> evidence = knowledgeRetriever.retrieveEvidence(context);
        if (evidence.isEmpty()) {
            evidence = List.of(knowledgeRetriever.getSafeFallback("VET", language));
        }

        GeneratedAdvisoryDto dto;
        if (geminiAiProvider != null && geminiAiProvider.isAvailable()) {
            try {
                dto = geminiAiProvider.generateVetSummary(context, evidence);
            } catch (Exception ex) {
                log.warn("[AdvisoryGenerationService] Gemini vet summary failed, falling back to local grounded provider: {}", ex.getMessage());
                dto = localAdvisoryProvider.generateVetSummary(context, evidence);
            }
        } else {
            dto = localAdvisoryProvider.generateVetSummary(context, evidence);
        }
        dto = safetyValidator.validateAndSanitize(dto);

        persistAdvisory(dto);
        return dto;
    }

    @Transactional
    public GeneratedAdvisoryDto generateOfficerAdvisory(String district, String language) {
        return generateOfficerAdvisory(district, language, null, null);
    }

    @Transactional
    public GeneratedAdvisoryDto generateOfficerAdvisory(String district, String language, Double containmentRadiusKm, Double surveillanceRadiusKm) {
        AdvisoryContext context = new AdvisoryContext();
        context.setDistrict(district != null ? district : "Satara");
        context.setTargetRole("OFFICER");
        context.setLanguage(language != null ? language : "en");
        context.setContainmentRadiusKm(containmentRadiusKm);
        context.setSurveillanceRadiusKm(surveillanceRadiusKm);

        // Integrate with real AI Risk Intelligence
        try {
            AiRiskPredictionDto prediction = riskIntelligenceService.getPredictionForDistrict(context.getDistrict());
            context.setRiskScore(prediction.getRiskScore());
            context.setTriagePriority(prediction.getRiskLevel());
            if (prediction.getTopContributingFactors() != null && !prediction.getTopContributingFactors().isEmpty()) {
                context.setSuspectedCondition(prediction.getTopContributingFactors().get(0).getFeature());
            }
        } catch (Exception ignored) {
            context.setRiskScore(60);
            context.setTriagePriority("HIGH");
        }

        List<KnowledgeChunk> evidence = knowledgeRetriever.retrieveEvidence(context);
        if (evidence.isEmpty()) {
            evidence = List.of(knowledgeRetriever.getSafeFallback("OFFICER", language));
        }

        GeneratedAdvisoryDto dto;
        if (geminiAiProvider != null && geminiAiProvider.isAvailable()) {
            try {
                dto = geminiAiProvider.generateOfficerAdvisory(context, evidence);
            } catch (Exception ex) {
                log.warn("[AdvisoryGenerationService] Gemini officer advisory failed, falling back to local grounded provider: {}", ex.getMessage());
                dto = localAdvisoryProvider.generateOfficerAdvisory(context, evidence);
            }
        } else {
            dto = localAdvisoryProvider.generateOfficerAdvisory(context, evidence);
        }
        dto = safetyValidator.validateAndSanitize(dto);

        persistAdvisory(dto);
        return dto;
    }

    @Transactional(readOnly = true)
    public GeneratedAdvisoryDto getAdvisoryByCaseId(String caseId, String callerMobile, boolean isFarmerRole) {
        SurveillanceCase sc = caseRepository.findById(caseId)
                .orElseThrow(() -> new ResourceNotFoundException("Case not found: " + caseId));

        if (isFarmerRole && callerMobile != null && !callerMobile.isBlank()) {
            if (!callerMobile.equals(sc.getFarmerMobile())) {
                throw new AccessDeniedException("Access Denied: You cannot view advisories for another farmer's case.");
            }
        }

        Optional<RagAdvisoryEntity> entityOpt = ragAdvisoryRepository.findFirstByCaseIdOrderByCreatedAtDesc(caseId);
        if (entityOpt.isPresent()) {
            return mapEntityToDto(entityOpt.get());
        }

        // Generate dynamic fallback for this case
        AdvisoryContext context = new AdvisoryContext();
        context.setCaseId(caseId);
        context.setTargetRole(isFarmerRole ? "FARMER" : "VET");
        context.setLanguage("en");
        enrichContextFromCase(context, sc);
        return generateFarmerAdvisory(context);
    }

    @Transactional(readOnly = true)
    public KnowledgeChunk getDiseaseGuidance(String diseaseKey, String role, String language) {
        return knowledgeRetriever.getDiseaseGuidance(diseaseKey, role, language)
                .orElseGet(() -> knowledgeRetriever.getSafeFallback(role, language));
    }

    private void enrichContextFromCase(AdvisoryContext context, SurveillanceCase sc) {
        context.setAnimalId(sc.getAnimalId());
        context.setSpecies(sc.getAnimalType());
        if (sc.getSymptoms() != null) {
            context.setSymptoms(Arrays.asList(sc.getSymptoms().split("\\s*,\\s*")));
        }
        context.setDescription(sc.getDescription());
        context.setSuspectedCondition(sc.getSuspectedCondition());
        context.setTriagePriority(sc.getPriority());
        context.setDistrict(sc.getDistrict());
        context.setVillage(sc.getVillage());
    }

    private void persistAdvisory(GeneratedAdvisoryDto dto) {
        try {
            RagAdvisoryEntity entity = new RagAdvisoryEntity();
            entity.setId(dto.getId());
            entity.setCaseId(dto.getCaseId());
            entity.setDistrict(dto.getDistrict());
            entity.setRole(dto.getRole());
            entity.setLanguage(dto.getLanguage());
            entity.setTitle(dto.getTitle());
            entity.setSummary(dto.getSummary());
            entity.setContent(dto.getContent() != null ? dto.getContent() : dto.getSummary());
            entity.setImmediateActions(objectMapper.writeValueAsString(dto.getImmediateActions()));
            entity.setPreventionActions(objectMapper.writeValueAsString(dto.getPreventionActions()));
            entity.setEscalationMessage(dto.getEscalationMessage());
            entity.setRiskLevel(dto.getRiskLevel());
            entity.setGenerationMode(dto.getGenerationMode());
            entity.setProvider(dto.getProvider());
            entity.setModelVersion(dto.getModelVersion());
            entity.setEvidenceCount(dto.getEvidenceCount());
            entity.setContainmentRadiusKm(dto.getContainmentRadiusKm());
            entity.setSurveillanceRadiusKm(dto.getSurveillanceRadiusKm());
            entity.setZoneStatusNotice(dto.getZoneStatusNotice());
            entity.setSourceReferences(objectMapper.writeValueAsString(dto.getSources()));
            entity.setCreatedAt(dto.getCreatedAt() != null ? dto.getCreatedAt() : Instant.now());

            ragAdvisoryRepository.save(entity);
        } catch (Exception e) {
            // Log persistence error without interrupting user response
            System.err.println("Warning: Failed to persist RAG advisory: " + e.getMessage());
        }
    }

    private GeneratedAdvisoryDto mapEntityToDto(RagAdvisoryEntity entity) {
        GeneratedAdvisoryDto dto = new GeneratedAdvisoryDto();
        dto.setId(entity.getId());
        dto.setCaseId(entity.getCaseId());
        dto.setDistrict(entity.getDistrict());
        dto.setRole(entity.getRole());
        dto.setLanguage(entity.getLanguage());
        dto.setTitle(entity.getTitle());
        dto.setSummary(entity.getSummary());
        dto.setContent(entity.getContent());
        dto.setEscalationMessage(entity.getEscalationMessage());
        dto.setRiskLevel(entity.getRiskLevel());
        dto.setGenerationMode(entity.getGenerationMode());
        dto.setProvider(entity.getProvider());
        dto.setModelVersion(entity.getModelVersion());
        dto.setEvidenceCount(entity.getEvidenceCount());
        dto.setContainmentRadiusKm(entity.getContainmentRadiusKm());
        dto.setSurveillanceRadiusKm(entity.getSurveillanceRadiusKm());
        dto.setZoneStatusNotice(entity.getZoneStatusNotice());
        dto.setCreatedAt(entity.getCreatedAt());

        try {
            if (entity.getImmediateActions() != null) {
                dto.setImmediateActions(objectMapper.readValue(entity.getImmediateActions(), new TypeReference<List<String>>() {}));
            }
            if (entity.getPreventionActions() != null) {
                dto.setPreventionActions(objectMapper.readValue(entity.getPreventionActions(), new TypeReference<List<String>>() {}));
            }
            if (entity.getSourceReferences() != null) {
                dto.setSources(objectMapper.readValue(entity.getSourceReferences(), new TypeReference<List<SourceReferenceDto>>() {}));
            }
        } catch (JsonProcessingException ignored) {}

        return safetyValidator.validateAndSanitize(dto);
    }
}
