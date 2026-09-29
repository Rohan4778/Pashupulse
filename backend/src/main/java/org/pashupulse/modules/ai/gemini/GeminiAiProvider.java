package org.pashupulse.modules.ai.gemini;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.pashupulse.config.GeminiProperties;
import org.pashupulse.config.SurveillanceZoneProperties;
import org.pashupulse.modules.advisory.rag.*;
import org.pashupulse.modules.ai.AiProvider;
import org.pashupulse.modules.ai.dto.PossibleConditionDto;
import org.pashupulse.modules.ai.dto.StructuredSymptomAssessment;
import org.pashupulse.modules.ai.dto.SymptomAssessmentContext;
import org.pashupulse.modules.ai.gemini.dto.GeminiBlob;
import org.pashupulse.modules.ai.gemini.dto.GeminiContent;
import org.pashupulse.modules.ai.gemini.dto.GeminiGenerationConfig;
import org.pashupulse.modules.ai.gemini.dto.GeminiPart;
import org.pashupulse.modules.ai.gemini.dto.GeminiRequestDto;
import org.pashupulse.modules.ai.gemini.dto.GeminiResponseDto;
import org.pashupulse.modules.animal.dto.AnimalImageAnalysisResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import java.util.*;

@Component
public class GeminiAiProvider implements AiProvider, AiAdvisoryProvider {

    private static final Logger log = LoggerFactory.getLogger(GeminiAiProvider.class);

    private final GeminiClient geminiClient;
    private final GeminiProperties geminiProperties;
    private final AdvisorySafetyValidator safetyValidator;
    private final SurveillanceZoneProperties zoneProperties;
    private final ObjectMapper objectMapper;

    public GeminiAiProvider(GeminiClient geminiClient,
                            GeminiProperties geminiProperties,
                            AdvisorySafetyValidator safetyValidator,
                            SurveillanceZoneProperties zoneProperties,
                            ObjectMapper objectMapper) {
        this.geminiClient = geminiClient;
        this.geminiProperties = geminiProperties;
        this.safetyValidator = safetyValidator;
        this.zoneProperties = zoneProperties != null ? zoneProperties : new SurveillanceZoneProperties();
        this.objectMapper = objectMapper;
    }

    @Override
    public String getProviderName() {
        return "GEMINI";
    }

    @Override
    public String getModelVersion() {
        return geminiProperties.getModel();
    }

    @Override
    public boolean isAvailable() {
        return geminiProperties.isConfigured();
    }

    @Override
    public StructuredSymptomAssessment assessSymptoms(SymptomAssessmentContext context) {
        if (!isAvailable()) {
            throw new GeminiApiException("Gemini is not configured or disabled", 503);
        }

        long startMs = System.currentTimeMillis();

        GeminiRequestDto request = new GeminiRequestDto();

        // 1. System instruction
        String systemPrompt = """
                You are PashuPulse Veterinary Syndromic Decision Support AI.
                Analyze the livestock syndromic observations submitted by a farmer and provide an objective clinical syndromic assessment.

                STRICT CLINICAL SAFETY RULES:
                1. NEVER declare a definitive or confirmed diagnosis. All conditions must be marked as 'Suspected' or 'Differential Consideration' requiring on-site veterinary physical examination.
                2. NEVER prescribe specific antibiotic names, prescription-only antimicrobial drugs, or synthetic pharmaceuticals (e.g. DO NOT recommend oxytetracycline, enrofloxacin, ivermectin, dexamethasone, penicillin).
                3. NEVER provide drug dosages, injection volumes (e.g. mg/kg, ml/dose), or administration schedules.
                4. NEVER invent unverified outbreak claims or statistics.
                5. Emphasize supportive care (clean water, shade, gruel feed, isolation, biosecurity, antiseptics like potassium permanganate or povidone iodine) and immediate village veterinary dispensary notification.
                6. Tailor possible conditions to the specific animal species, symptoms, and clinical description provided. Do not use generic answers.
                7. Output MUST strictly conform to the provided JSON schema.
                """;

        request.setSystemInstruction(new GeminiContent("system", systemPrompt));

        // 2. Build Structured JSON Schema
        GeminiGenerationConfig config = new GeminiGenerationConfig();
        config.setResponseMimeType("application/json");
        config.setTemperature(0.2);
        config.setMaxOutputTokens(1500);
        config.setResponseSchema(buildSymptomAssessmentSchema());
        request.setGenerationConfig(config);

        // 3. Build Prompt without PII
        StringBuilder userPrompt = new StringBuilder();
        userPrompt.append("CLINICAL SYMPTOM OBSERVATION:\n");
        userPrompt.append("- Animal Species: ").append(context.getSpecies() != null ? context.getSpecies() : "Livestock").append("\n");
        if (context.getBreed() != null) userPrompt.append("- Breed: ").append(context.getBreed()).append("\n");
        if (context.getAge() != null) userPrompt.append("- Age: ").append(context.getAge()).append("\n");
        if (context.getGender() != null) userPrompt.append("- Gender: ").append(context.getGender()).append("\n");
        userPrompt.append("- Reported Symptoms: ").append(context.getSymptoms() != null ? String.join(", ", context.getSymptoms()) : "None specified").append("\n");
        if (context.getDescription() != null && !context.getDescription().isBlank()) {
            userPrompt.append("- Clinical Description: ").append(context.getDescription()).append("\n");
        }
        if (context.getDistrict() != null) userPrompt.append("- District Region: ").append(context.getDistrict()).append("\n");
        if (context.getVaccinationStatus() != null) userPrompt.append("- Vaccination History: ").append(context.getVaccinationStatus()).append("\n");
        userPrompt.append("- Language: ").append(context.getLanguage() != null ? context.getLanguage() : "en").append("\n");

        request.setContents(List.of(new GeminiContent("user", userPrompt.toString())));

        // 4. Call Gemini
        GeminiResponseDto response = geminiClient.generateContent(request);
        String rawText = response.extractFirstText();

        if (rawText == null || rawText.isBlank()) {
            throw new GeminiApiException("Gemini returned an empty response body", 502, GeminiApiException.ErrorCategory.NON_TRANSIENT);
        }

        String rawJson = stripMarkdownCodeFences(rawText);

        try {
            StructuredSymptomAssessment assessment = objectMapper.readValue(rawJson, StructuredSymptomAssessment.class);
            assessment.setAiProvider("GEMINI");
            assessment.setAiModel(geminiProperties.getModel());
            assessment.setAssessmentSource("AI_GEMINI");
            long attemptLatency = response.getLastAttemptLatencyMs() > 0 ? response.getLastAttemptLatencyMs() : (System.currentTimeMillis() - startMs);
            long totalLatency = response.getTotalLatencyMs() > 0 ? response.getTotalLatencyMs() : (System.currentTimeMillis() - startMs);
            assessment.setLatencyMs(attemptLatency);
            assessment.setTotalLatencyMs(totalLatency);
            assessment.setAttemptCount(response.getAttemptCount() > 0 ? response.getAttemptCount() : 1);
            assessment.setRetryCount(response.getRetryCount());
            assessment.setRawResponseJson(rawJson);

            // 5. Apply Safety Sanitization & Validation
            sanitizeAssessment(assessment);

            return assessment;

        } catch (Exception ex) {
            log.error("[GeminiAiProvider] Failed to parse structured JSON response from Gemini: {}", rawJson, ex);
            throw new GeminiApiException("Malformed JSON returned by Gemini: " + ex.getMessage(), ex, 502, GeminiApiException.ErrorCategory.NON_TRANSIENT);
        }
    }

    @Override
    public GeneratedAdvisoryDto generateGroundedAdvisory(AdvisoryContext context, List<KnowledgeChunk> evidence) {
        String role = context.getTargetRole() != null ? context.getTargetRole().toUpperCase(Locale.ROOT) : "FARMER";
        return switch (role) {
            case "VET" -> generateVetSummary(context, evidence);
            case "OFFICER" -> generateOfficerAdvisory(context, evidence);
            default -> generateFarmerAdvisory(context, evidence);
        };
    }

    @Override
    public GeneratedAdvisoryDto generateFarmerAdvisory(AdvisoryContext context, List<KnowledgeChunk> evidence) {
        return generateRoleAdvisory(context, evidence, "FARMER");
    }

    @Override
    public GeneratedAdvisoryDto generateVetSummary(AdvisoryContext context, List<KnowledgeChunk> evidence) {
        return generateRoleAdvisory(context, evidence, "VET");
    }

    @Override
    public GeneratedAdvisoryDto generateOfficerAdvisory(AdvisoryContext context, List<KnowledgeChunk> evidence) {
        return generateRoleAdvisory(context, evidence, "OFFICER");
    }

    private GeneratedAdvisoryDto generateRoleAdvisory(AdvisoryContext context, List<KnowledgeChunk> evidence, String role) {
        if (!isAvailable()) {
            throw new GeminiApiException("Gemini is not configured or disabled", 503);
        }

        GeminiRequestDto request = new GeminiRequestDto();

        String systemPrompt = """
                You are PashuPulse Grounded Veterinary Advisory AI.
                Synthesize a tailored advisory for a livestock health situation.
                
                GROUNDED RULES:
                1. You must base your clinical advice ONLY on the verified official knowledge chunks provided.
                2. Do not invent ungrounded medical claims, drugs, or statistics.
                3. Prohibit specific prescription antibiotics or synthetic drug dosages.
                4. Containment perimeters are illustrative spatial planning tools and require physical verification by veterinary officers.
                5. Output MUST strictly conform to the provided JSON schema.
                """;

        request.setSystemInstruction(new GeminiContent("system", systemPrompt));

        GeminiGenerationConfig config = new GeminiGenerationConfig();
        config.setResponseMimeType("application/json");
        config.setTemperature(0.2);
        config.setMaxOutputTokens(1500);
        config.setResponseSchema(buildAdvisorySchema());
        request.setGenerationConfig(config);

        StringBuilder prompt = new StringBuilder();
        prompt.append("ROLE: ").append(role).append("\n");
        prompt.append("DISTRICT: ").append(context.getDistrict() != null ? context.getDistrict() : "Maharashtra").append("\n");
        if (context.getSpecies() != null) prompt.append("SPECIES: ").append(context.getSpecies()).append("\n");
        if (context.getSuspectedCondition() != null) prompt.append("SUSPECTED CONDITION: ").append(context.getSuspectedCondition()).append("\n");
        if (context.getSymptoms() != null) prompt.append("SYMPTOMS: ").append(String.join(", ", context.getSymptoms())).append("\n");
        prompt.append("LANGUAGE: ").append(context.getLanguage() != null ? context.getLanguage() : "en").append("\n\n");

        prompt.append("<grounded_knowledge>\n");
        if (evidence != null && !evidence.isEmpty()) {
            for (KnowledgeChunk c : evidence) {
                prompt.append("Source: ").append(c.getTitle()).append("\n");
                prompt.append("Summary: ").append(c.getSummary()).append("\n");
                if (c.getImmediateActions() != null) prompt.append("Immediate Actions: ").append(String.join("; ", c.getImmediateActions())).append("\n");
                if (c.getPreventionActions() != null) prompt.append("Prevention: ").append(String.join("; ", c.getPreventionActions())).append("\n");
                if (c.getEscalationGuidelines() != null) prompt.append("Escalation: ").append(c.getEscalationGuidelines()).append("\n");
                prompt.append("---\n");
            }
        } else {
            prompt.append("General biosecurity and supportive care only.\n");
        }
        prompt.append("</grounded_knowledge>\n");

        request.setContents(List.of(new GeminiContent("user", prompt.toString())));

        GeminiResponseDto response = geminiClient.generateContent(request);
        String rawText = response.extractFirstText();

        if (rawText == null || rawText.isBlank()) {
            throw new GeminiApiException("Gemini returned empty advisory JSON", 502, GeminiApiException.ErrorCategory.NON_TRANSIENT);
        }

        String rawJson = stripMarkdownCodeFences(rawText);

        try {
            Map<String, Object> map = objectMapper.readValue(rawJson, new TypeReference<Map<String, Object>>() {});
            GeneratedAdvisoryDto dto = new GeneratedAdvisoryDto();
            dto.setId("GEM-ADV-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase(Locale.ROOT));
            dto.setCaseId(context.getCaseId());
            dto.setDistrict(context.getDistrict());
            dto.setRole(role);
            dto.setLanguage(context.getLanguage() != null ? context.getLanguage() : "en");
            dto.setGenerationMode("GEMINI_GROUNDED");
            dto.setProvider("GEMINI");
            dto.setModelVersion(geminiProperties.getModel());
            dto.setEvidenceCount(evidence != null ? evidence.size() : 0);

            dto.setTitle((String) map.getOrDefault("title", "Livestock Health Advisory"));
            dto.setSummary((String) map.getOrDefault("summary", ""));
            dto.setContent((String) map.getOrDefault("content", dto.getSummary()));
            dto.setEscalationMessage((String) map.getOrDefault("escalationMessage", "Contact village veterinary officer."));
            dto.setRiskLevel((String) map.getOrDefault("riskLevel", "MEDIUM"));

            if (map.get("immediateActions") instanceof List<?> list) {
                dto.setImmediateActions(list.stream().map(Object::toString).toList());
            }
            if (map.get("preventionActions") instanceof List<?> list) {
                dto.setPreventionActions(list.stream().map(Object::toString).toList());
            }

            if ("OFFICER".equalsIgnoreCase(role)) {
                double cKm = context.getContainmentRadiusKm() != null ? context.getContainmentRadiusKm() : zoneProperties.getDefaultContainmentRadiusKm();
                double sKm = context.getSurveillanceRadiusKm() != null ? context.getSurveillanceRadiusKm() : zoneProperties.getDefaultSurveillanceRadiusKm();
                dto.setContainmentRadiusKm(cKm);
                dto.setSurveillanceRadiusKm(sKm);
                dto.setZoneStatusNotice(zoneProperties.getLabel() + " (Pending Field Delineation)");
            }

            // Populate source references from evidence
            List<SourceReferenceDto> sources = new ArrayList<>();
            if (evidence != null) {
                for (KnowledgeChunk k : evidence) {
                    if (k.getCitations() != null) {
                        sources.addAll(k.getCitations());
                    }
                }
            }
            dto.setSources(new ArrayList<>(new LinkedHashSet<>(sources)));

            return safetyValidator.validateAndSanitize(dto);

        } catch (Exception ex) {
            log.error("[GeminiAiProvider] Error parsing advisory response: {}", rawJson, ex);
            throw new GeminiApiException("Failed to parse Gemini advisory response: " + ex.getMessage(), ex, 502, GeminiApiException.ErrorCategory.NON_TRANSIENT);
        }
    }

    public static String stripMarkdownCodeFences(String text) {
        if (text == null) return null;
        String trimmed = text.trim();
        if (trimmed.startsWith("```json")) {
            trimmed = trimmed.substring(7);
        } else if (trimmed.startsWith("```JSON")) {
            trimmed = trimmed.substring(7);
        } else if (trimmed.startsWith("```")) {
            trimmed = trimmed.substring(3);
        }
        if (trimmed.endsWith("```")) {
            trimmed = trimmed.substring(0, trimmed.length() - 3);
        }
        return trimmed.trim();
    }

    private void sanitizeAssessment(StructuredSymptomAssessment assessment) {
        if (assessment.getConfidence() == null || assessment.getConfidence().isBlank()) {
            assessment.setConfidence("Moderate");
        }
        if (assessment.getOverallAssessment() == null || assessment.getOverallAssessment().isBlank()) {
            assessment.setOverallAssessment("Syndromic veterinary assessment.");
        }

        // Sanitize string fields through AdvisorySafetyValidator patterns
        if (assessment.getOverallAssessment() != null) {
            assessment.setOverallAssessment(safetyValidator.sanitizeText(assessment.getOverallAssessment(), true));
        }
        if (assessment.getReasoning() != null) {
            assessment.setReasoning(safetyValidator.sanitizeText(assessment.getReasoning(), true));
        }

        if (assessment.getPossibleConditions() != null) {
            for (PossibleConditionDto pc : assessment.getPossibleConditions()) {
                if (pc.getCondition() != null) {
                    pc.setCondition(safetyValidator.sanitizeText(pc.getCondition(), false));
                }
                if (pc.getReason() != null) {
                    pc.setReason(safetyValidator.sanitizeText(pc.getReason(), false));
                }
            }
        }

        if (assessment.getRecommendedChecks() != null) {
            List<String> sanitizedChecks = new ArrayList<>();
            for (String chk : assessment.getRecommendedChecks()) {
                sanitizedChecks.add(safetyValidator.sanitizeText(chk, false));
            }
            assessment.setRecommendedChecks(sanitizedChecks);
        }

        if (assessment.getBiosecurityActions() != null) {
            List<String> sanitizedActions = new ArrayList<>();
            for (String act : assessment.getBiosecurityActions()) {
                sanitizedActions.add(safetyValidator.sanitizeText(act, false));
            }
            assessment.setBiosecurityActions(sanitizedActions);
        }

        // Enforce mandatory disclaimer
        assessment.setDisclaimer("AI-assisted veterinary syndromic assessment. Final diagnosis and treatment decisions require veterinary evaluation.");
        assessment.setVeterinaryReviewRequired(true);
    }

    private Map<String, Object> buildSymptomAssessmentSchema() {
        Map<String, Object> schema = new LinkedHashMap<>();
        schema.put("type", "OBJECT");

        Map<String, Object> props = new LinkedHashMap<>();

        // possibleConditions
        Map<String, Object> condItem = new LinkedHashMap<>();
        condItem.put("type", "OBJECT");
        Map<String, Object> condProps = new LinkedHashMap<>();
        condProps.put("condition", Map.of("type", "STRING"));
        condProps.put("likelihood", Map.of("type", "STRING", "enum", List.of("High", "Moderate", "Low")));
        condProps.put("reason", Map.of("type", "STRING"));
        condItem.put("properties", condProps);
        condItem.put("required", List.of("condition", "likelihood", "reason"));

        props.put("possibleConditions", Map.of("type", "ARRAY", "items", condItem));
        props.put("overallAssessment", Map.of("type", "STRING"));
        props.put("confidence", Map.of("type", "STRING", "enum", List.of("High", "Moderate", "Low")));
        props.put("reasoning", Map.of("type", "STRING"));
        props.put("recommendedChecks", Map.of("type", "ARRAY", "items", Map.of("type", "STRING")));
        props.put("biosecurityActions", Map.of("type", "ARRAY", "items", Map.of("type", "STRING")));
        props.put("urgency", Map.of("type", "STRING", "enum", List.of("critical", "urgent", "routine")));
        props.put("veterinaryReviewRequired", Map.of("type", "BOOLEAN"));
        props.put("language", Map.of("type", "STRING"));
        props.put("disclaimer", Map.of("type", "STRING"));

        schema.put("properties", props);
        schema.put("required", List.of("possibleConditions", "overallAssessment", "confidence",
                "recommendedChecks", "biosecurityActions", "urgency", "veterinaryReviewRequired"));

        return schema;
    }

    private Map<String, Object> buildAdvisorySchema() {
        Map<String, Object> schema = new LinkedHashMap<>();
        schema.put("type", "OBJECT");

        Map<String, Object> props = new LinkedHashMap<>();
        props.put("title", Map.of("type", "STRING"));
        props.put("summary", Map.of("type", "STRING"));
        props.put("content", Map.of("type", "STRING"));
        props.put("escalationMessage", Map.of("type", "STRING"));
        props.put("riskLevel", Map.of("type", "STRING", "enum", List.of("CRITICAL", "HIGH", "MEDIUM", "LOW")));
        props.put("immediateActions", Map.of("type", "ARRAY", "items", Map.of("type", "STRING")));
        props.put("preventionActions", Map.of("type", "ARRAY", "items", Map.of("type", "STRING")));

        schema.put("properties", props);
        schema.put("required", List.of("title", "summary", "content", "immediateActions", "preventionActions", "riskLevel"));
        return schema;
    }

    public AnimalImageAnalysisResponse analyzeAnimalImage(byte[] imageBytes, String mimeType) {
        if (!isAvailable()) {
            throw new GeminiApiException("Gemini is not configured or disabled", 503);
        }
        if (imageBytes == null || imageBytes.length == 0) {
            throw new IllegalArgumentException("Image bytes cannot be empty");
        }

        long startMs = System.currentTimeMillis();

        GeminiRequestDto request = new GeminiRequestDto();

        String systemPrompt = """
                You are assisting livestock field workers with preliminary animal image observation.

                Analyze ONLY what can reasonably be observed from the supplied image.

                Return JSON only.

                Do NOT claim veterinary diagnosis.
                Do NOT invent measurements.
                Do NOT provide medication or dosage.
                Do NOT claim exact animal weight from an image.
                Do NOT claim disease absence/presence with certainty.
                Do NOT fabricate confidence.

                Identify:
                1. likely animal species/category
                2. possible breed/type if visually distinguishable
                3. visible physical observations
                4. image quality
                5. whether the image is suitable for preliminary identification
                6. uncertainty/limitations

                If breed cannot be reliably determined, return null/unknown rather than guessing.

                If the image is unclear or does not contain an animal, explicitly state that.
                """;

        request.setSystemInstruction(new GeminiContent("system", systemPrompt));

        GeminiGenerationConfig config = new GeminiGenerationConfig();
        config.setResponseMimeType("application/json");
        config.setTemperature(0.2);
        config.setMaxOutputTokens(1500);
        config.setResponseSchema(buildAnimalImageAnalysisSchema());
        request.setGenerationConfig(config);

        String base64Image = Base64.getEncoder().encodeToString(imageBytes);
        List<GeminiPart> parts = List.of(
                new GeminiPart(new GeminiBlob(mimeType, base64Image)),
                new GeminiPart("Please analyze this animal image according to the instructions and return JSON conforming to the schema.")
        );
        GeminiContent content = new GeminiContent();
        content.setRole("user");
        content.setParts(parts);
        request.setContents(List.of(content));

        log.info("[GeminiAiProvider] Invoking multimodal animal image analysis (size={} bytes, mimeType={})",
                imageBytes.length, mimeType);

        GeminiResponseDto response = geminiClient.generateContent(request);

        String rawJson = null;
        if (response != null && response.getCandidates() != null && !response.getCandidates().isEmpty()) {
            var candidate = response.getCandidates().get(0);
            if (candidate.getContent() != null && candidate.getContent().getParts() != null && !candidate.getContent().getParts().isEmpty()) {
                rawJson = candidate.getContent().getParts().get(0).getText();
            }
        }

        if (rawJson == null || rawJson.isBlank()) {
            throw new GeminiApiException("Empty or null response received from Gemini image analysis", 502);
        }

        rawJson = stripMarkdownCodeFences(rawJson);

        try {
            AnimalImageAnalysisResponse result = objectMapper.readValue(rawJson, AnimalImageAnalysisResponse.class);
            sanitizeImageAnalysis(result);
            log.info("[GeminiAiProvider] Multimodal analysis completed in {}ms: species={}, breed={}, confidence={}",
                    System.currentTimeMillis() - startMs, result.getSpecies(), result.getPossibleBreed(), result.getBreedConfidence());
            return result;
        } catch (Exception ex) {
            log.error("[GeminiAiProvider] Error parsing animal image analysis JSON: {}", rawJson, ex);
            throw new GeminiApiException("Failed to parse Gemini image analysis response: " + ex.getMessage(), ex, 502, GeminiApiException.ErrorCategory.NON_TRANSIENT);
        }
    }

    private void sanitizeImageAnalysis(AnimalImageAnalysisResponse response) {
        if (response.getSpecies() != null) {
            response.setSpecies(safetyValidator.sanitizeText(response.getSpecies(), false));
        }
        if (response.getPossibleBreed() != null) {
            response.setPossibleBreed(safetyValidator.sanitizeText(response.getPossibleBreed(), false));
        }
        if (response.getBreedConfidence() == null || response.getBreedConfidence().isBlank()) {
            response.setBreedConfidence("UNKNOWN");
        } else {
            String conf = response.getBreedConfidence().toUpperCase().trim();
            if (!List.of("LOW", "MODERATE", "HIGH", "UNKNOWN").contains(conf)) {
                conf = "UNKNOWN";
            }
            response.setBreedConfidence(conf);
        }

        if (response.getImageQuality() == null || response.getImageQuality().isBlank()) {
            response.setImageQuality("FAIR");
        } else {
            String qual = response.getImageQuality().toUpperCase().trim();
            if (!List.of("POOR", "FAIR", "GOOD").contains(qual)) {
                qual = "FAIR";
            }
            response.setImageQuality(qual);
        }

        if (response.getVisibleObservations() != null) {
            List<String> sanitizedObs = new ArrayList<>();
            for (String obs : response.getVisibleObservations()) {
                String s = safetyValidator.sanitizeText(obs, false);
                s = s.replaceAll("(?i)\\b\\d+(\\.\\d+)?\\s*(kg|kilogram|lbs?|pounds?)\\b", "[weight omitted]");
                sanitizedObs.add(s);
            }
            response.setVisibleObservations(sanitizedObs);
        }

        if (response.getLimitations() != null) {
            List<String> sanitizedLimits = new ArrayList<>();
            for (String lim : response.getLimitations()) {
                sanitizedLimits.add(safetyValidator.sanitizeText(lim, false));
            }
            response.setLimitations(sanitizedLimits);
        }

        response.setDisclaimer("Preliminary AI observation — verify with a veterinarian.");
    }

    private Map<String, Object> buildAnimalImageAnalysisSchema() {
        Map<String, Object> schema = new LinkedHashMap<>();
        schema.put("type", "OBJECT");

        Map<String, Object> props = new LinkedHashMap<>();
        props.put("species", Map.of("type", "STRING"));
        props.put("possibleBreed", Map.of("type", "STRING"));
        props.put("breedConfidence", Map.of("type", "STRING", "enum", List.of("LOW", "MODERATE", "HIGH", "UNKNOWN")));
        props.put("visibleObservations", Map.of("type", "ARRAY", "items", Map.of("type", "STRING")));
        props.put("imageQuality", Map.of("type", "STRING", "enum", List.of("POOR", "FAIR", "GOOD")));
        props.put("animalVisible", Map.of("type", "BOOLEAN"));
        props.put("suitableForIdentification", Map.of("type", "BOOLEAN"));
        props.put("limitations", Map.of("type", "ARRAY", "items", Map.of("type", "STRING")));

        schema.put("properties", props);
        schema.put("required", List.of("species", "breedConfidence", "visibleObservations", "imageQuality", "animalVisible", "suitableForIdentification", "limitations"));
        return schema;
    }
}

