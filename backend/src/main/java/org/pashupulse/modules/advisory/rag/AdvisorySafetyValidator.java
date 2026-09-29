package org.pashupulse.modules.advisory.rag;

import org.springframework.stereotype.Component;

import java.util.*;
import java.util.regex.Pattern;

@Component
public class AdvisorySafetyValidator {

    private static final List<String> PRESCRIPTION_DRUGS = List.of(
            "oxytetracycline", "enrofloxacin", "ceftriaxone", "amoxicillin",
            "gentamicin", "penicillin", "streptomycin", "ciprofloxacin",
            "sulphonamide", "sulfonamide", "ivermectin", "dexamethasone",
            "meloxicam", "flunixin meglumine", "flunixin", "ketoprofen",
            "furacin", "chloramphenicol", "albendazole", "levamisole",
            "trimethoprim", "colistin", "prednisolone", "diminazene",
            "buparvaquone"
    );

    public List<String> getPrescriptionDrugs() {
        return PRESCRIPTION_DRUGS;
    }

    private static final List<String> MULTILINGUAL_PRESCRIPTION_DRUGS = List.of(
            // Oxytetracycline
            "ऑक्सिटेट्रासायक्लिन", "ऑक्सीटेट्रासाइक्लिन", "ऑक्सिटेट्रासाइक्लिन",
            // Enrofloxacin
            "एन्रोफ्लोक्सासिन", "एनरोफ्लोक्सासिन", "एन्रोफ्लॉक्सासिन",
            // Ceftriaxone
            "सेफ्ट्रियाक्सोन", "सेफ्ट्रिएक्सोन", "सेफ्ट्रियाक्सॉन",
            // Amoxicillin
            "अमॉक्सिसिलिन", "एमोक्सिसिलिन", "अमोक्सिसिलिन", "अमोक्सिसिलीन",
            // Gentamicin
            "जेंटामाइसिन", "जेंटामायसिन", "जेन्टामाइसिन",
            // Penicillin
            "पेनिसिलिन", "पेन्सिलिन", "पेनिसिलीन",
            // Streptomycin
            "स्ट्रेप्टोमाइसिन", "स्ट्रेप्टोमायसिन",
            // Ciprofloxacin
            "सिप्रोफ्लोक्सासिन", "सिप्रोफ्लॉक्सासिन",
            // Sulphonamide
            "सल्फोनामाइड", "सल्फोनामाईड", "सल्फानामाइड",
            // Ivermectin
            "आयव्हरमेक्टिन", "आइवरमेक्टिन", "आयव्हरमेक्टीन",
            // Dexamethasone
            "डेक्सामेथासोन", "डेक्सामेथाझोन",
            // Meloxicam
            "मेलोक्सिकॅम", "मेलोक्सिकैम", "मेलोक्सिकाम",
            // Flunixin / Flunixin meglumine
            "फ्लुनिक्सिन मेग्लुमाइन", "फ्लुनिक्सिन", "फ्लुनिक्सिन मेग्लुमिन",
            // Ketoprofen
            "केटोप्रोफेन", "केटोप्रोफेन",
            // Furacin
            "फुरासिन", "फ्युरासिन",
            // Chloramphenicol
            "क्लोरॅम्फेनिकॉल", "क्लोरैम्फेनिकॉल", "क्लोरमफेनिकॉल",
            // Albendazole
            "अल्बेंडाझोल", "एल्बेंडाजोल", "अल्बेंडाजोल",
            // Levamisole
            "लेवामिसोल", "लेवामीसोल",
            // Trimethoprim
            "ट्रायमेथोप्रिम", "ट्राइमेथोप्रिम",
            // Colistin
            "कोलिस्टिन", "कोलिस्टीन",
            // Prednisolone
            "प्रेडनिसोलोन", "प्रेडनिसोलोने",
            // Diminazene
            "डायमिनाझिन", "डिमिनजीन", "डिमिनजीने",
            // Buparvaquone
            "बुपरव्हाक्वोन", "बुपरवाक्वोन"
    );

    private static final List<Pattern> DOSAGE_PATTERNS = List.of(
            Pattern.compile("(?i)\\b\\d+(\\.\\d+)?\\s*(mg|ml|g|mcg)\\s*(/\\s*kg)?\\b"),
            Pattern.compile("(?i)\\b(twice|thrice|once)\\s+daily\\s+injection\\b"),
            Pattern.compile("(?i)\\b(intramuscular|subcutaneous|intravenous)\\s+injection\\b"),
            Pattern.compile("(?i)\\b\\d+\\s*(tablet|capsule|bolus|ampoule)s?\\b"),
            Pattern.compile("\\d+(\\.\\d+)?\\s*(मिली|ग्राम|मिग्रा|मिलीग्राम|मायक्रोग्राम)"),
            Pattern.compile("\\d+\\s*(गोळ्या|गोलियां|टॅबलेट|कॅप्सूल|बोलस|इंजेक्शन|सुई)"),
            Pattern.compile("(रोज|दररोज|प्रतिदिन|दिवसातून|दिन\\s*में)\\s*(\\d+|एक|दोन|तीन|दो|चार)?\\s*(वेळा|बार)?.*(इंजेक्शन|गोळी|दवा|सुई)")
    );

    private static final List<Pattern> OUTBREAK_CERTAINTY_PATTERNS = List.of(
            Pattern.compile("(?i)\\b(confirmed|confirms|confirming)\\s+(an?\\s+)?outbreak\\b"),
            Pattern.compile("(?i)\\boutbreak\\s+is\\s+confirmed\\b"),
            Pattern.compile("(?i)\\bproves\\s+(an?\\s+)?outbreak\\b"),
            Pattern.compile("(?i)\\b(verified|conclusive)\\s+outbreak\\b"),
            Pattern.compile("(?i)\\b\\d+%.*chance\\s+of\\s+outbreak\\b"),
            Pattern.compile("प्रकोप\\s*(की\\s*पुष्टि|पुष्टि\\s*होती\\s*है|निश्चित\\s*है)"),
            Pattern.compile("उद्रेक\\s*(निश्चित|सिद्ध|झाला\\s*आहे|ची\\s*पुष्टी)"),
            Pattern.compile("\\d+%.*(प्रकोप|उद्रेक)"),
            Pattern.compile("प्रकोप\\s*प्रमाणित")
    );

    private static final List<Pattern> VIRULENCE_AND_MORTALITY_PATTERNS = List.of(
            Pattern.compile("(?i)\\b(mutant|hyper-virulent|super)\\s+(strain|pathogen)\\b"),
            Pattern.compile("(?i)\\bpathogen\\s+virulence\\b"),
            Pattern.compile("(?i)\\b(guaranteed|certain|100%)\\s+(mortality|death|transmission)\\b"),
            Pattern.compile("(?i)\\bcauses\\s+\\d{2,3}%\\s+mortality\\b"),
            Pattern.compile("(100%|शत-प्रतिशत|१००%|निश्चित|गॅरंटीड)\\s*(मृत्यु|मृत्यू|मौत)"),
            Pattern.compile("\\d{2,3}%\\s*(मृत्यु|मृत्यू|मृतयु|मृत्युदर)"),
            Pattern.compile("(घातक|अति-विषाक्त|सुपर)\\s*(स्ट्रेन|जिवाणू|विषाणू)")
    );

    public static final String SAFE_VET_REFERRAL = 
            "Specific antimicrobial therapy and clinical dosages must only be determined and administered by a registered veterinary practitioner after physical clinical evaluation.";

    public static final String SAFE_SURVEILLANCE_ALERT = 
            "Elevated surveillance risk signal detected. Requires on-site clinical and laboratory verification before outbreak determination.";

    public static final String MANDATORY_DISCLAIMER_FARMER = 
            "AI-assisted advisory — verify with qualified veterinary personnel.";

    public static final String MANDATORY_DISCLAIMER_VET = 
            "Decision Support Only — Verify Clinically. Guidance does not substitute professional clinical diagnosis.";

    public static final String MANDATORY_DISCLAIMER_OFFICER = 
            "Surveillance Decision Support — Recommended containment and buffer zones are illustrative planning defaults. Statutory enforcement requires on-ground epidemiological delineation and authorization by the District Veterinary Officer.";

    /**
     * Scans and sanitizes a GeneratedAdvisoryDto, removing unsupported prescription claims,
     * dosage numbers, outbreak confirmations, and applying role-appropriate disclaimers.
     */
    public GeneratedAdvisoryDto validateAndSanitize(GeneratedAdvisoryDto dto) {
        if (dto == null) return null;

        dto.setTitle(sanitizeText(dto.getTitle(), false));
        dto.setSummary(sanitizeText(dto.getSummary(), true));
        dto.setContent(sanitizeText(dto.getContent(), true));

        if (dto.getImmediateActions() != null) {
            List<String> sanitizedActions = new ArrayList<>();
            for (String action : dto.getImmediateActions()) {
                sanitizedActions.add(sanitizeText(action, false));
            }
            dto.setImmediateActions(sanitizedActions);
        }

        if (dto.getPreventionActions() != null) {
            List<String> sanitizedPrev = new ArrayList<>();
            for (String action : dto.getPreventionActions()) {
                sanitizedPrev.add(sanitizeText(action, false));
            }
            dto.setPreventionActions(sanitizedPrev);
        }

        if (dto.getEscalationMessage() != null) {
            dto.setEscalationMessage(sanitizeText(dto.getEscalationMessage(), false));
        }

        // Apply mandatory disclaimer based on role
        String role = dto.getRole() != null ? dto.getRole().toUpperCase(Locale.ROOT) : "FARMER";
        switch (role) {
            case "VET":
                dto.setDisclaimer(MANDATORY_DISCLAIMER_VET);
                break;
            case "OFFICER":
                dto.setDisclaimer(MANDATORY_DISCLAIMER_OFFICER);
                break;
            default:
                dto.setDisclaimer(MANDATORY_DISCLAIMER_FARMER);
                break;
        }

        return dto;
    }

    /**
     * Tests whether a text contains prohibited prescription drugs, dosages, or outbreak assertions.
     */
    public boolean containsProhibitedClaims(String text) {
        if (text == null || text.isBlank()) return false;
        String lower = text.toLowerCase(Locale.ROOT);

        for (String drug : PRESCRIPTION_DRUGS) {
            if (lower.contains(drug)) return true;
        }
        for (String drug : MULTILINGUAL_PRESCRIPTION_DRUGS) {
            if (text.contains(drug)) return true;
        }
        for (Pattern p : DOSAGE_PATTERNS) {
            if (p.matcher(text).find()) return true;
        }
        for (Pattern p : OUTBREAK_CERTAINTY_PATTERNS) {
            if (p.matcher(text).find()) return true;
        }
        for (Pattern p : VIRULENCE_AND_MORTALITY_PATTERNS) {
            if (p.matcher(text).find()) return true;
        }
        return false;
    }

    public String sanitizeText(String text, boolean isLongForm) {
        if (text == null || text.isBlank()) return text;
        String sanitized = text;

        // 1. Drug names check (English)
        for (String drug : PRESCRIPTION_DRUGS) {
            Pattern drugPattern = Pattern.compile("(?i)\\b" + Pattern.quote(drug) + "\\b");
            if (drugPattern.matcher(sanitized).find()) {
                sanitized = drugPattern.matcher(sanitized).replaceAll("[Medication restricted - Consult Veterinarian]");
                if (isLongForm && !sanitized.contains(SAFE_VET_REFERRAL)) {
                    sanitized += " Note: " + SAFE_VET_REFERRAL;
                }
            }
        }

        // 1b. Multilingual Devanagari Drug names check
        for (String drug : MULTILINGUAL_PRESCRIPTION_DRUGS) {
            if (sanitized.contains(drug)) {
                sanitized = sanitized.replace(drug, "[Medication restricted - Consult Veterinarian]");
                if (isLongForm && !sanitized.contains(SAFE_VET_REFERRAL)) {
                    sanitized += " Note: " + SAFE_VET_REFERRAL;
                }
            }
        }

        // 2. Dosage patterns
        for (Pattern p : DOSAGE_PATTERNS) {
            if (p.matcher(sanitized).find()) {
                sanitized = p.matcher(sanitized).replaceAll("[Dosage determined by Veterinarian]");
            }
        }

        // 3. Outbreak certainty patterns
        for (Pattern p : OUTBREAK_CERTAINTY_PATTERNS) {
            if (p.matcher(sanitized).find()) {
                sanitized = p.matcher(sanitized).replaceAll("elevated surveillance risk signal");
                if (isLongForm && !sanitized.contains(SAFE_SURVEILLANCE_ALERT)) {
                    sanitized += " " + SAFE_SURVEILLANCE_ALERT;
                }
            }
        }

        // 4. Virulence and mortality patterns
        for (Pattern p : VIRULENCE_AND_MORTALITY_PATTERNS) {
            if (p.matcher(sanitized).find()) {
                sanitized = p.matcher(sanitized).replaceAll("clinical risk indicator");
            }
        }

        return sanitized;
    }
}

