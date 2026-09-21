package org.pashupulse.modules.advisory.rag;

import org.pashupulse.config.SurveillanceZoneProperties;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.*;

@Component("localGroundedAdvisoryProvider")
public class LocalGroundedAdvisoryProvider implements AiAdvisoryProvider {

    private final AdvisorySafetyValidator safetyValidator;
    private final SurveillanceZoneProperties zoneProperties;

    public LocalGroundedAdvisoryProvider(AdvisorySafetyValidator safetyValidator) {
        this(safetyValidator, new SurveillanceZoneProperties());
    }

    @Autowired
    public LocalGroundedAdvisoryProvider(AdvisorySafetyValidator safetyValidator, SurveillanceZoneProperties zoneProperties) {
        this.safetyValidator = safetyValidator;
        this.zoneProperties = zoneProperties != null ? zoneProperties : new SurveillanceZoneProperties();
    }

    @Override
    public String getProviderName() {
        return "LOCAL_GROUNDED";
    }

    @Override
    public String getModelVersion() {
        return "pashupulse-rag-v1.0";
    }

    @Override
    public GeneratedAdvisoryDto generateFarmerAdvisory(AdvisoryContext context, List<KnowledgeChunk> evidence) {
        GeneratedAdvisoryDto dto = new GeneratedAdvisoryDto();
        dto.setId("RAG-ADV-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase(Locale.ROOT));
        dto.setCaseId(context.getCaseId());
        dto.setDistrict(context.getDistrict());
        dto.setRole("FARMER");
        dto.setLanguage(context.getLanguage() != null ? context.getLanguage() : "en");
        dto.setGenerationMode("RAG_GROUNDED");
        dto.setProvider(getProviderName());
        dto.setModelVersion(getModelVersion());
        dto.setEvidenceCount(evidence != null ? evidence.size() : 0);
        dto.setRiskLevel(context.getTriagePriority() != null && context.getTriagePriority().equalsIgnoreCase("critical") ? "CRITICAL" : "HIGH");

        List<SourceReferenceDto> sources = new ArrayList<>();
        List<String> immediateActions = new ArrayList<>();
        List<String> preventionActions = new ArrayList<>();

        if (evidence != null && !evidence.isEmpty()) {
            KnowledgeChunk primary = evidence.get(0);
            dto.setTitle(primary.getTitle());
            dto.setSummary(primary.getSummary());
            dto.setContent(primary.getSummary() + " " + primary.getEscalationGuidelines());
            dto.setEscalationMessage(primary.getEscalationGuidelines());

            for (KnowledgeChunk chunk : evidence) {
                if (chunk.getImmediateActions() != null) {
                    immediateActions.addAll(chunk.getImmediateActions());
                }
                if (chunk.getPreventionActions() != null) {
                    preventionActions.addAll(chunk.getPreventionActions());
                }
                if (chunk.getCitations() != null) {
                    sources.addAll(chunk.getCitations());
                }
            }
        } else {
            dto.setTitle("General Animal Health & Biosecurity Advisory");
            dto.setSummary("Non-specific syndromic signs reported. Immediate physical examination by a registered veterinarian is recommended.");
            dto.setContent("Ensure adequate clean water, shade, and isolate the animal from healthy livestock pending clinical examination.");
            dto.setEscalationMessage("Contact your village veterinary officer immediately.");
            immediateActions.add("Isolate animal in clean sheltered pen.");
            immediateActions.add("Provide fresh clean drinking water.");
            preventionActions.add("Maintain shed hygiene and apply lime wash to floors.");
        }

        // Deduplicate actions and citations
        dto.setImmediateActions(new ArrayList<>(new LinkedHashSet<>(immediateActions)));
        dto.setPreventionActions(new ArrayList<>(new LinkedHashSet<>(preventionActions)));
        dto.setSources(new ArrayList<>(new LinkedHashSet<>(sources)));

        return safetyValidator.validateAndSanitize(dto);
    }

    @Override
    public GeneratedAdvisoryDto generateVetSummary(AdvisoryContext context, List<KnowledgeChunk> evidence) {
        GeneratedAdvisoryDto dto = new GeneratedAdvisoryDto();
        dto.setId("RAG-ADV-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase(Locale.ROOT));
        dto.setCaseId(context.getCaseId());
        dto.setDistrict(context.getDistrict());
        dto.setRole("VET");
        dto.setLanguage("en");
        dto.setGenerationMode("RAG_GROUNDED");
        dto.setProvider(getProviderName());
        dto.setModelVersion(getModelVersion());
        dto.setEvidenceCount(evidence != null ? evidence.size() : 0);
        dto.setRiskLevel(context.getTriagePriority() != null ? context.getTriagePriority().toUpperCase(Locale.ROOT) : "URGENT");

        String suspected = context.getSuspectedCondition() != null ? context.getSuspectedCondition() : "Undifferentiated Malaise";
        dto.setTitle("Clinical Differential & Diagnostic Guidance: " + suspected);

        StringBuilder summary = new StringBuilder();
        summary.append("Clinical case review for animal ID ").append(context.getAnimalId() != null ? context.getAnimalId() : "N/A");
        if (context.getSpecies() != null) {
            summary.append(" (").append(context.getSpecies()).append(")");
        }
        summary.append(". Syndromic presentation: ").append(context.getSymptoms() != null ? String.join(", ", context.getSymptoms()) : "Unspecified");
        summary.append(". Rule-based triage classification: ").append(suspected).append(" [").append(dto.getRiskLevel()).append("].");
        dto.setSummary(summary.toString());

        List<String> immediateActions = new ArrayList<>();
        List<String> preventionActions = new ArrayList<>();
        List<SourceReferenceDto> sources = new ArrayList<>();

        if (evidence != null && !evidence.isEmpty()) {
            for (KnowledgeChunk chunk : evidence) {
                if (chunk.getImmediateActions() != null) {
                    immediateActions.addAll(chunk.getImmediateActions());
                }
                if (chunk.getPreventionActions() != null) {
                    preventionActions.addAll(chunk.getPreventionActions());
                }
                if (chunk.getCitations() != null) {
                    sources.addAll(chunk.getCitations());
                }
            }
            if (evidence.get(0).getClinicalNotes() != null) {
                dto.setContent(evidence.get(0).getClinicalNotes());
            }
            dto.setEscalationMessage(evidence.get(0).getEscalationGuidelines());
        } else {
            immediateActions.add("Perform detailed general clinical examination (rectal temp, heart rate, ruminal contractions).");
            immediateActions.add("Collect baseline blood smear / sterile diagnostic swab prior to broad-spectrum medical therapy.");
            preventionActions.add("Enforce barrier nursing and shed quarantine pending definitive laboratory diagnosis.");
            dto.setContent("Comprehensive differential workup required.");
            dto.setEscalationMessage("Notify district epidemiology surveillance cell if high morbidity is observed.");
        }

        dto.setImmediateActions(new ArrayList<>(new LinkedHashSet<>(immediateActions)));
        dto.setPreventionActions(new ArrayList<>(new LinkedHashSet<>(preventionActions)));
        dto.setSources(new ArrayList<>(new LinkedHashSet<>(sources)));

        return safetyValidator.validateAndSanitize(dto);
    }

    @Override
    public GeneratedAdvisoryDto generateOfficerAdvisory(AdvisoryContext context, List<KnowledgeChunk> evidence) {
        GeneratedAdvisoryDto dto = new GeneratedAdvisoryDto();
        dto.setId("RAG-ADV-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase(Locale.ROOT));
        dto.setDistrict(context.getDistrict() != null ? context.getDistrict() : "Monitored District");
        dto.setRole("OFFICER");
        dto.setLanguage("en");
        dto.setGenerationMode("RAG_GROUNDED");
        dto.setProvider(getProviderName());
        dto.setModelVersion(getModelVersion());
        dto.setEvidenceCount(evidence != null ? evidence.size() : 0);

        int riskScore = context.getRiskScore() != null ? context.getRiskScore() : 50;
        String riskLevel = riskScore >= 70 ? "HIGH" : (riskScore >= 40 ? "MEDIUM" : "LOW");
        dto.setRiskLevel(riskLevel);

        dto.setTitle("District Surveillance Advisory & Outbreak Containment Protocol: " + dto.getDistrict());

        StringBuilder summary = new StringBuilder();
        summary.append("AI-assisted epidemiological risk intelligence for District ").append(dto.getDistrict());
        summary.append(": Composite Surveillance Risk Score = ").append(riskScore).append("/100 (").append(riskLevel).append("). ");
        summary.append("Decision-Support Signal: This metric reflects syndromic density, ML velocity indicators, and agro-climatic vector stress. ");
        summary.append("It does NOT confirm a biological disease outbreak; active on-ground field verification is required.");
        dto.setSummary(summary.toString());

        double containmentKm = context.getContainmentRadiusKm() != null ? context.getContainmentRadiusKm() : zoneProperties.getDefaultContainmentRadiusKm();
        double surveillanceKm = context.getSurveillanceRadiusKm() != null ? context.getSurveillanceRadiusKm() : zoneProperties.getDefaultSurveillanceRadiusKm();

        dto.setContainmentRadiusKm(containmentKm);
        dto.setSurveillanceRadiusKm(surveillanceKm);
        dto.setZoneStatusNotice(zoneProperties.getLabel() + " (Pending Field Delineation)");

        String containmentStr = (containmentKm == (long) containmentKm) ? String.format("%d", (long) containmentKm) : String.format("%.1f", containmentKm);
        String surveillanceStr = (surveillanceKm == (long) surveillanceKm) ? String.format("%d", (long) surveillanceKm) : String.format("%.1f", surveillanceKm);

        List<String> immediateActions = new ArrayList<>();
        immediateActions.add("Deploy Rapid Response Veterinary Team (RRVT) to active syndromic clusters in " + dto.getDistrict() + ".");
        immediateActions.add("Establish illustrative/configurable surveillance zones (planning defaults: " + containmentStr + " km inner containment perimeter and " + surveillanceStr + " km outer surveillance buffer zone, subject to local geographical delineation and field veterinary assessment).");
        immediateActions.add("Direct taluka veterinary dispensaries to initiate daily active search and report suspected cases.");

        List<String> preventionActions = new ArrayList<>();
        preventionActions.add("Audit village-level vaccination coverage under National Animal Disease Control Programme (NADCP).");
        preventionActions.add("Issue transit check-post advisory to monitor livestock movements into " + dto.getDistrict() + ".");
        preventionActions.add("Conduct biosecurity awareness drives for dairy cooperatives and smallholder farmers.");
        preventionActions.add("Surveillance zone perimeters are illustrative spatial planning tools and require physical verification and formal delineation by the District Veterinary Officer / Rapid Response Team before statutory enforcement.");

        dto.setEscalationMessage("Submit preliminary field verification findings to the State Directorate of Animal Husbandry within 24 hours.");
        dto.setContent("Integrated surveillance protocol combining RAG-grounded standard operating procedures and real-time risk intelligence.");

        List<SourceReferenceDto> sources = new ArrayList<>();
        if (evidence != null) {
            for (KnowledgeChunk chunk : evidence) {
                if (chunk.getCitations() != null) {
                    sources.addAll(chunk.getCitations());
                }
            }
        }
        if (sources.isEmpty()) {
            sources.add(new SourceReferenceDto(
                    "National Animal Disease Control Programme (NADCP) Surveillance Protocol",
                    "Department of Animal Husbandry and Dairying (DAHD)",
                    "Standard Operating Procedure for Livestock Disease Surveillance & Ring Immunization Principles",
                    "https://dahd.nic.in",
                    "VERIFIED_OFFICIAL"
            ));
        }

        dto.setImmediateActions(immediateActions);
        dto.setPreventionActions(preventionActions);
        dto.setSources(new ArrayList<>(new LinkedHashSet<>(sources)));

        return safetyValidator.validateAndSanitize(dto);
    }
}

