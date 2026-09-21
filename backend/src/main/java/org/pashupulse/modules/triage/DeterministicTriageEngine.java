package org.pashupulse.modules.triage;

import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@Component
public class DeterministicTriageEngine {

    public TriageResultDto evaluate(String species, List<String> symptoms, String description) {
        TriageResultDto result = new TriageResultDto();
        List<SuspectedConditionDto> suspected = new ArrayList<>();
        List<String> checks = new ArrayList<>();
        List<String> actions = new ArrayList<>();
        String zoonotic = null;

        String spec = species != null ? species.toLowerCase(Locale.ROOT) : "other";
        String desc = description != null ? description.toLowerCase(Locale.ROOT) : "";

        List<String> normSymptoms = symptoms != null 
                ? symptoms.stream().map(s -> s.toLowerCase(Locale.ROOT)).toList() 
                : List.of();

        boolean hasFever = normSymptoms.stream().anyMatch(s -> s.contains("fever")) || desc.contains("fever") || desc.contains("temperature");
        boolean hasSkin = normSymptoms.stream().anyMatch(s -> s.contains("skin") || s.contains("nodule") || s.contains("lump")) || desc.contains("nodule") || desc.contains("scab") || desc.contains("lump");
        boolean hasMouth = normSymptoms.stream().anyMatch(s -> s.contains("mouth") || s.contains("blister") || s.contains("saliv") || s.contains("drool")) || desc.contains("mouth") || desc.contains("saliva") || desc.contains("blister") || desc.contains("drool") || desc.contains("ulcer");
        boolean hasLameness = normSymptoms.stream().anyMatch(s -> s.contains("walk") || s.contains("lame") || s.contains("limp")) || desc.contains("limp") || desc.contains("hoof") || desc.contains("foot") || desc.contains("lame");
        boolean hasAnorexia = normSymptoms.stream().anyMatch(s -> s.contains("eat") || s.contains("anorexia") || s.contains("appetite")) || desc.contains("appetite") || desc.contains("not eating");
        boolean hasDiarrhea = normSymptoms.stream().anyMatch(s -> s.contains("diarrhea") || s.contains("loose")) || desc.contains("diarrhea");
        boolean hasRespiratory = normSymptoms.stream().anyMatch(s -> s.contains("cough") || s.contains("breath")) || desc.contains("breathing") || desc.contains("cough");

        int calculatedScore = 30; // Baseline
        String priority = "routine";
        String riskLevel = "LOW";

        // 1. Foot & Mouth Disease (FMD) Rule
        if ((spec.equals("cow") || spec.equals("buffalo") || spec.equals("goat") || spec.equals("sheep"))
                && hasFever && (hasMouth || hasLameness)) {
            suspected.add(new SuspectedConditionDto(
                    "Suspected Foot and Mouth Disease (FMD)",
                    "High",
                    "Pyrexia accompanied by oral vesicular lesions or interdigital coronary inflammation in cloven-hoofed animal. (Veterinary confirmation required)"
            ));
            checks.add("Inspect buccal mucosa, tongue dorsum, and dental pad for ruptured vesicles.");
            checks.add("Examine interdigital clefts of all four hooves.");
            checks.add("Collect oral vesicular fluid in buffered transport media for antigen ELISA.");
            actions.add("Isolate animal immediately from the herd.");
            actions.add("Apply 4% sodium carbonate or mild potassium permanganate wash.");
            calculatedScore = Math.max(calculatedScore, 92);
            priority = "critical";
            riskLevel = "CRITICAL";
        }

        // 2. Lumpy Skin Disease (LSD) Rule
        if ((spec.equals("cow") || spec.equals("buffalo")) && hasSkin && (hasFever || hasAnorexia)) {
            suspected.add(new SuspectedConditionDto(
                    "Suspected Lumpy Skin Disease (LSD)",
                    "High",
                    "Cutaneous circumscribed nodular eruptions accompanied by pyrexia in bovines. (Veterinary confirmation required)"
            ));
            checks.add("Palpate prescapular and precrural superficial lymph nodes.");
            checks.add("Check for edema in dewlap, brisket, and distal limbs.");
            checks.add("Collect skin scab biopsies for Capripoxvirus PCR confirmation.");
            actions.add("Apply mosquito/tick vector repellents in the shed.");
            actions.add("Strictly quarantine animal to avoid vector transmission.");
            calculatedScore = Math.max(calculatedScore, 88);
            if (!priority.equals("critical")) priority = "urgent";
            if (!riskLevel.equals("CRITICAL")) riskLevel = "HIGH";
        }

        // 3. Contagious Ecthyma (Orf) in Small Ruminants
        if ((spec.equals("goat") || spec.equals("sheep")) && hasSkin && (hasAnorexia || hasMouth || hasFever)) {
            suspected.add(new SuspectedConditionDto(
                    "Suspected Contagious Ecthyma (Orf / Scabby Mouth)",
                    "High",
                    "Crusty papules and proliferative scabs localized around lips and commissures in small ruminants. (Veterinary confirmation required)"
            ));
            checks.add("Examine buccal cavity to rule out systemic Peste des Petits Ruminants (PPR).");
            checks.add("Collect sterile scabs for PCR examination.");
            actions.add("Apply topical 5% Glycerine-Iodine solution to crusty lesions.");
            actions.add("Provide soft nutritious mash or gruel feed.");
            zoonotic = "CAUTION: Orf (Parapoxvirus) is zoonotic to humans. Wear disposable gloves when touching lesions.";
            calculatedScore = Math.max(calculatedScore, 75);
            if (!priority.equals("critical")) priority = "urgent";
            if (riskLevel.equals("LOW")) riskLevel = "MEDIUM";
        }

        // 4. Peste des Petits Ruminants (PPR) Rule
        if ((spec.equals("goat") || spec.equals("sheep")) && hasFever && (hasDiarrhea || hasRespiratory || hasMouth)) {
            suspected.add(new SuspectedConditionDto(
                    "Suspected Peste des Petits Ruminants (PPR)",
                    "Moderate",
                    "Pyrexia with catarrhal discharge, oral necrotic erosions, or enteritis in caprine/ovine stock. (Veterinary confirmation required)"
            ));
            checks.add("Check rectal temperature; check conjunctiva for discharge.");
            checks.add("Collect nasal and conjunctival swabs for PPRV RT-PCR.");
            actions.add("Administer oral rehydration electrolytes to combat dehydration.");
            calculatedScore = Math.max(calculatedScore, 86);
            if (!priority.equals("critical")) priority = "urgent";
            if (!riskLevel.equals("CRITICAL")) riskLevel = "HIGH";
        }

        // 5. General / Lameness / Foot Rot
        if (hasLameness && suspected.isEmpty()) {
            suspected.add(new SuspectedConditionDto(
                    "Suspected Interdigital Necrobacillosis (Foot Rot) / Sole Injury",
                    "Moderate",
                    "Localized digital pain and inflammation without systemic vesicular spread. (Veterinary confirmation required)"
            ));
            checks.add("Clean and inspect interdigital space for foreign stones, puncture wounds, or necrotic odor.");
            actions.add("Keep feet in clean, dry shelter; prepare 5% copper sulphate footbath.");
            calculatedScore = Math.max(calculatedScore, 55);
            priority = "routine";
            riskLevel = "MEDIUM";
        }

        // Fallback default if no specific syndromic match
        if (suspected.isEmpty()) {
            suspected.add(new SuspectedConditionDto(
                    "Unspecified Bovine/Caprine Malaise",
                    "Moderate",
                    "Non-specific syndromic signs reported. On-site clinical evaluation required."
            ));
            checks.add("Record rectal temperature, respiratory rate, and heart rate.");
            checks.add("Inspect ruminal contractions and feed intake.");
            actions.add("Provide fresh clean drinking water and shade.");
            calculatedScore = Math.max(calculatedScore, hasFever ? 60 : 40);
            priority = hasFever ? "urgent" : "routine";
            riskLevel = hasFever ? "MEDIUM" : "LOW";
        }

        result.setRiskScore(calculatedScore);
        result.setRiskLevel(riskLevel);
        result.setPriority(priority);
        result.setSuspectedConditions(suspected);
        result.setRecommendedChecks(checks);
        result.setSuggestedActions(actions);
        result.setZoonoticWarning(zoonotic);

        return result;
    }
}

