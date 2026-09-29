package org.pashupulse.modules.advisory.rag;

import org.springframework.stereotype.Component;

import java.util.*;

@Component
public class DefaultKnowledgeRetriever implements KnowledgeRetriever {

    private final List<KnowledgeChunk> knowledgeRepository = new ArrayList<>();

    public DefaultKnowledgeRetriever() {
        seedKnowledgeRepository();
    }

    @Override
    public List<KnowledgeChunk> retrieveEvidence(AdvisoryContext context) {
        if (context == null) {
            return Collections.emptyList();
        }

        String targetRole = context.getTargetRole() != null ? context.getTargetRole().toUpperCase(Locale.ROOT) : "FARMER";
        String lang = normalizeLanguage(context.getLanguage());
        String species = context.getSpecies() != null ? context.getSpecies().toLowerCase(Locale.ROOT) : "";
        String suspected = context.getSuspectedCondition() != null ? context.getSuspectedCondition().toLowerCase(Locale.ROOT) : "";
        String desc = context.getDescription() != null ? context.getDescription().toLowerCase(Locale.ROOT) : "";
        List<String> symptoms = context.getSymptoms() != null 
                ? context.getSymptoms().stream().map(s -> s.toLowerCase(Locale.ROOT)).toList() 
                : Collections.emptyList();

        List<KnowledgeChunk> matches = new ArrayList<>();

        for (KnowledgeChunk chunk : knowledgeRepository) {
            if (!chunk.getLanguage().equalsIgnoreCase(lang)) {
                continue;
            }
            if (!chunk.getTargetRole().equalsIgnoreCase("ALL") && !chunk.getTargetRole().equalsIgnoreCase(targetRole)) {
                continue;
            }

            boolean conditionMatch = matchesCondition(chunk.getConditionKey(), species, suspected, desc, symptoms);
            boolean speciesMatch = chunk.getTargetSpecies().isEmpty() || 
                    chunk.getTargetSpecies().stream().anyMatch(s -> s.equalsIgnoreCase(species) || species.contains(s) || s.contains(species));

            if (conditionMatch && (species.isBlank() || speciesMatch)) {
                matches.add(chunk);
            }
        }

        // If no direct condition match, check if general biosecurity applies for compatible species
        if (matches.isEmpty() && (!symptoms.isEmpty() || !desc.isBlank() || context.getDistrict() != null)) {
            for (KnowledgeChunk chunk : knowledgeRepository) {
                if (chunk.getConditionKey().equals("GENERAL_BIOSECURITY") && chunk.getLanguage().equalsIgnoreCase(lang)) {
                    boolean speciesMatch = species.isBlank() || chunk.getTargetSpecies().isEmpty() || 
                            chunk.getTargetSpecies().stream().anyMatch(s -> s.equalsIgnoreCase(species) || species.contains(s) || s.contains(species));
                    if (speciesMatch && (chunk.getTargetRole().equalsIgnoreCase("ALL") || chunk.getTargetRole().equalsIgnoreCase(targetRole))) {
                        matches.add(chunk);
                    }
                }
            }
        }

        return matches;
    }

    @Override
    public Optional<KnowledgeChunk> getDiseaseGuidance(String diseaseKey, String role, String language) {
        String lang = normalizeLanguage(language);
        String targetRole = role != null ? role.toUpperCase(Locale.ROOT) : "FARMER";
        String key = diseaseKey != null ? diseaseKey.trim().toUpperCase(Locale.ROOT) : "";

        return knowledgeRepository.stream()
                .filter(c -> c.getLanguage().equalsIgnoreCase(lang))
                .filter(c -> c.getConditionKey().equalsIgnoreCase(key) 
                        || c.getConditionName().toUpperCase(Locale.ROOT).contains(key)
                        || key.contains(c.getConditionKey()))
                .filter(c -> c.getTargetRole().equalsIgnoreCase("ALL") || c.getTargetRole().equalsIgnoreCase(targetRole))
                .findFirst();
    }

    @Override
    public KnowledgeChunk getSafeFallback(String role, String language) {
        String lang = normalizeLanguage(language);
        String targetRole = role != null ? role.toUpperCase(Locale.ROOT) : "FARMER";
        SourceReferenceDto ref = new SourceReferenceDto(
                "Clinical Veterinary Consultation Standard Protocol",
                "Department of Animal Husbandry and Dairying (DAHD)",
                "Standard Operating Procedure for Syndromic Field Evaluation",
                "https://dahd.nic.in",
                "OFFICIAL_PROTOCOL"
        );

        if ("VET".equalsIgnoreCase(targetRole)) {
            if ("mr".equalsIgnoreCase(lang)) {
                return new KnowledgeChunk(
                        "CHUNK-FALLBACK-VET-MR", "UNKNOWN", "अनिर्दिष्ट स्थिती (क्लिनिकल तपासणी)",
                        List.of("all"), "VET", "mr",
                        "पशुवैद्यकीय क्लिनिकल मूल्यमापन प्रोटोकॉल (निर्णय समर्थन)",
                        "नोंदवलेल्या लक्षणांसाठी पडताळणी केलेले विशिष्ट मार्गदर्शन उपलब्ध नाही. रुग्णाची सविस्तर क्लिनिकल तपासणी आवश्यक आहे.",
                        List.of("तापमान, श्वसन गती व पचनसंस्थेची प्रत्यक्ष क्लिनिकल तपासणी करा.", "औषधोपचारापूर्वी प्राथमिक रक्त नमुना किंवा स्वॅब संकलित करा."),
                        List.of("निश्चित निदानापर्यंत जनावराला विलगीकरणात ठेवण्याचे निर्देश द्या.", "इतर जनावरांवर लक्ष ठेवा."),
                        "साथीची लक्षणे आढळल्यास जिल्हा रोग नियंत्रण कक्षास त्वरित सूचित करा.",
                        "Comprehensive on-site clinical evaluation and differential diagnosis required.",
                        List.of(ref)
                );
            } else if ("hi".equalsIgnoreCase(lang)) {
                return new KnowledgeChunk(
                        "CHUNK-FALLBACK-VET-HI", "UNKNOWN", "अनिर्दिष्ट स्थिति (नैदानिक मूल्यांकन)",
                        List.of("all"), "VET", "hi",
                        "पशु चिकित्सा नैदानिक मूल्यांकन प्रोटोकॉल (निर्णय समर्थन)",
                        "उल्लेखित लक्षणों के लिए सत्यापित विशिष्ट मार्गदर्शन उपलब्ध नहीं है। मौके पर विस्तृत नैदानिक परीक्षण आवश्यक है।",
                        List.of("तापमान, नाड़ी गति एवं जुगाली की स्थिति की जांच करें।", "विशिष्ट दवा से पूर्व प्राथमिक रक्त स्मीयर या स्वैब एकत्र करें।"),
                        List.of("सटीक निदान तक पशु को अलग रखने का निर्देश दें।", "झुंड के अन्य पशुओं पर निगरानी रखें।"),
                        "असामान्य प्रसार दिखने पर जिला महामारी विज्ञान इकाई को सूचित करें।",
                        "Comprehensive on-site clinical evaluation and differential diagnosis required.",
                        List.of(ref)
                );
            } else {
                return new KnowledgeChunk(
                        "CHUNK-FALLBACK-VET-EN", "UNKNOWN", "Unspecified Condition (Clinical Assessment)",
                        List.of("all"), "VET", "en",
                        "Veterinary Clinical Diagnostic Protocol (Decision Support)",
                        "Insufficient verified guidance available for the specified condition. Perform comprehensive physical examination.",
                        List.of("Perform detailed physical examination (temperature, pulse, respiratory rate, ruminal motility).", "Collect baseline diagnostic swabs or blood smear prior to therapy."),
                        List.of("Direct strict patient isolation pending definitive diagnosis.", "Monitor remaining herd members for similar signs."),
                        "Notify district epidemiological surveillance cell if unusual cluster or high morbidity occurs.",
                        "Comprehensive on-site clinical evaluation and differential diagnosis required.",
                        List.of(ref)
                );
            }
        } else if ("OFFICER".equalsIgnoreCase(targetRole)) {
            if ("mr".equalsIgnoreCase(lang)) {
                return new KnowledgeChunk(
                        "CHUNK-FALLBACK-OFFICER-MR", "UNKNOWN", "जिल्हा पाळत व तपासणी प्रोटोकॉल",
                        List.of("all"), "OFFICER", "mr",
                        "जिल्हा पशु रोग पाळत मार्गदर्शन (निर्णय समर्थन)",
                        "संशयित लक्षणांसाठी विशिष्ट रोग निश्चित झालेला नाही. प्रत्यक्ष क्षेत्रीय पडताळणी आवश्यक आहे.",
                        List.of("संबंधित भागात शीघ्र प्रतिसाद पथक पाठवून स्थितीची खात्री करा.", "तालुका पशुवैद्यकीय दवाखान्यांना सक्रिय पाहणीचे आदेश द्या."),
                        List.of("गावनिहाय लसीकरण नोंदी तपासा.", "संशयित क्षेत्रातील जनावरांच्या हालचालींवर लक्ष ठेवा."),
                        "प्रयोगशाळा अहवाल आल्यानंतरच राज्य संचालनालयास अधिकृत अहवाल सादर करा.",
                        "Epidemiological surveillance and field verification required.",
                        List.of(ref)
                );
            } else if ("hi".equalsIgnoreCase(lang)) {
                return new KnowledgeChunk(
                        "CHUNK-FALLBACK-OFFICER-HI", "UNKNOWN", "जिला निगरानी एवं जांच प्रोटोकॉल",
                        List.of("all"), "OFFICER", "hi",
                        "जिला पशु रोग निगरानी मार्गदर्शन (निर्णय समर्थन)",
                        "संदिग्ध लक्षणों के लिए विशिष्ट रोग की पुष्टि नहीं हुई है। क्षेत्रीय सत्यापन आवश्यक है।",
                        List.of("प्रभावित क्षेत्र में त्वरित प्रतिक्रिया दल भेजकर वस्तुस्थिति की जांच कराएं।", "तालुका पशु चिकित्सालयों को सक्रिय निगरानी के निर्देश दें।"),
                        List.of("ग्राम स्तर पर टीकाकरण की स्थिति की समीक्षा करें।", "पशु आवागमन पर नजर रखें।"),
                        "प्रयोगशाला पुष्टि के पश्चात ही राज्य निदेशालय को अंतिम रिपोर्ट प्रेषित करें।",
                        "Epidemiological surveillance and field verification required.",
                        List.of(ref)
                );
            } else {
                return new KnowledgeChunk(
                        "CHUNK-FALLBACK-OFFICER-EN", "UNKNOWN", "District Surveillance Protocol",
                        List.of("all"), "OFFICER", "en",
                        "District Animal Disease Surveillance Protocol (Decision Support)",
                        "Unspecified syndromic presentation. Field epidemiological investigation recommended.",
                        List.of("Mobilize local veterinary officers for on-ground syndromic cluster verification.", "Direct taluka dispensaries to initiate syndromic case reporting."),
                        List.of("Review village vaccination records under national disease control programmes.", "Monitor livestock movement corridors in monitored taluka."),
                        "Formal notification requires laboratory confirmation from designated disease diagnostic lab.",
                        "Epidemiological surveillance and field verification required.",
                        List.of(ref)
                );
            }
        } else {
            if ("mr".equalsIgnoreCase(lang)) {
                return new KnowledgeChunk(
                        "CHUNK-FALLBACK-MR", "UNKNOWN", "अनिर्दिष्ट स्थिती",
                        List.of("all"), "FARMER", "mr",
                        "सुरक्षित पशुवैद्यकीय सल्ला (Decision Support)",
                        "नमूद लक्षणांसाठी पडताळणी केलेले विशिष्ट ज्ञान उपलब्ध नाही. कृपया स्थानिक पशुवैद्यकीय अधिकाऱ्यांशी त्वरित संपर्क साधा.",
                        List.of("आजारी जनावराला तात्काळ शांत, कोरड्या ठिकाणी वेगळे बांधा.", "स्वच्छ पिण्याचे पाणी उपलब्ध करा.", "कोणतेही औषध स्वतःहून देऊ नका."),
                        List.of("गोठ्याची नियमित स्वच्छता व निर्जंतुकीकरण राखा.", "इतर जनावरांवर लक्ष ठेवा."),
                        "लक्षणे वाढल्यास तात्काळ शासकीय पशुवैद्यकीय दवाखान्यात संपर्क साधा.",
                        "Comprehensive on-site clinical evaluation required.",
                        List.of(ref)
                );
            } else if ("hi".equalsIgnoreCase(lang)) {
                return new KnowledgeChunk(
                        "CHUNK-FALLBACK-HI", "UNKNOWN", "अनिर्दिष्ट स्थिति",
                        List.of("all"), "FARMER", "hi",
                        "सुरक्षित पशु चिकित्सा परामर्श (Decision Support)",
                        "उल्लेखित लक्षणों के लिए सत्यापित विशिष्ट मार्गदर्शन उपलब्ध नहीं है। कृपया तुरंत पंजीकृत पशु चिकित्सक से संपर्क करें।",
                        List.of("बीमार पशु को तुरंत साफ और हवादार स्थान पर अलग रखें।", "ताजा और साफ पीने का पानी दें।", "बिना डॉक्टर की सलाह कोई दवा न दें।"),
                        List.of("पशुशाला की नियमित सफाई और चूने का छिड़काव करें।", "अन्य पशुओं की निगरानी करें।"),
                        "लक्षण गंभीर होने पर नजदीकी पशु चिकित्सालय में संपर्क करें।",
                        "Comprehensive on-site clinical evaluation required.",
                        List.of(ref)
                );
            } else {
                return new KnowledgeChunk(
                        "CHUNK-FALLBACK-EN", "UNKNOWN", "Unspecified Condition",
                        List.of("all"), "FARMER", "en",
                        "Veterinary Clinical Care Protocol (Decision Support)",
                        "Insufficient verified guidance available for the specified condition. Please arrange an immediate physical examination by a qualified veterinary doctor.",
                        List.of("Isolate the animal immediately in a clean, shaded, and well-ventilated stall.", "Provide clean drinking water and palatable feed.", "Do not administer unprescribed medications."),
                        List.of("Maintain shed hygiene and apply lime wash to damp floor areas.", "Monitor all remaining herd members for similar signs."),
                        "If symptoms persist or worsen, contact your registered village veterinary officer immediately.",
                        "Comprehensive on-site clinical evaluation required.",
                        List.of(ref)
                );
            }
        }
    }

    private boolean matchesCondition(String conditionKey, String species, String suspected, String desc, List<String> symptoms) {
        String combined = (species + " " + suspected + " " + desc + " " + String.join(" ", symptoms)).toLowerCase(Locale.ROOT);
        switch (conditionKey) {
            case "FMD":
                return combined.contains("fmd") || combined.contains("foot and mouth") || combined.contains("खुरकूत") || combined.contains("खुरपका") || combined.contains("मुंहपका") || combined.contains("लाळ्या") ||
                        (combined.contains("mouth") && (combined.contains("blister") || combined.contains("saliv") || combined.contains("drool") || combined.contains("lame")));
            case "LSD":
                return combined.contains("lsd") || combined.contains("lumpy") || combined.contains("लंपी") || combined.contains("त्वचा रोग") ||
                        (combined.contains("nodule") || combined.contains("skin lump") || (combined.contains("skin") && combined.contains("fever")));
            case "PPR":
                return combined.contains("ppr") || combined.contains("goat plague") || combined.contains("peste") || combined.contains("पेस्ट") ||
                        (combined.contains("शेळी") && combined.contains("प्लेग")) || (combined.contains("बकरी") && combined.contains("प्लेग")) ||
                        combined.contains("प्लेग") || combined.contains("पीपीआर") ||
                        (combined.contains("goat") && combined.contains("diarrhea") && (combined.contains("mouth") || combined.contains("erosions")));
            case "ORF":
                return combined.contains("orf") || combined.contains("scabby") || combined.contains("ecthyma") || combined.contains("बोकड") || combined.contains("तोंडखुरी") || combined.contains("करडू तोंडखुरी") || combined.contains("ऑर्फ") || combined.contains("मुँहपका") ||
                        (combined.contains("पपड़ी") && (combined.contains("होंठ") || combined.contains("मुख") || combined.contains("घाव"))) ||
                        (combined.contains("scab") && (combined.contains("lip") || combined.contains("mouth")));
            case "HS":
                return combined.contains("hs") || combined.contains("haemorrhagic") || combined.contains("galghotu") || combined.contains("घटसर्प") || combined.contains("गलघोंटू") ||
                        (combined.contains("throat") && combined.contains("swelling") && combined.contains("breath"));
            case "BQ":
                return combined.contains("bq") || combined.contains("black quarter") || combined.contains("blackleg") || combined.contains("एकटांग्या") || combined.contains("फऱ्या") || combined.contains("लंगड़ा बुखार") || combined.contains("जहरबाद") ||
                        (combined.contains("crackling") || (combined.contains("thigh") && combined.contains("swelling")));
            case "GENERAL_BIOSECURITY":
                return combined.contains("biosecurity") || combined.contains("hygiene") || combined.contains("monsoon") || combined.contains("preventive") || combined.contains("स्वच्छता") || combined.contains("जैवसुरक्षा") || combined.contains("सफाई") || combined.contains("देखभाल") || combined.contains("गोठा स्वच्छता");
            default:
                return false;
        }
    }

    private String normalizeLanguage(String lang) {
        if (lang == null || lang.isBlank()) return "en";
        String l = lang.trim().toLowerCase(Locale.ROOT);
        if (l.equals("mr") || l.startsWith("mar")) return "mr";
        if (l.equals("hi") || l.startsWith("hin")) return "hi";
        return "en";
    }

    private void seedKnowledgeRepository() {
        SourceReferenceDto dahdFmdRef = new SourceReferenceDto(
                "National Animal Disease Control Programme (NADCP) - FMD Guidelines",
                "Department of Animal Husbandry and Dairying (DAHD), Govt. of India",
                "Standard Operating Procedure for Foot and Mouth Disease Containment 2024",
                "https://dahd.nic.in/schemes/programmes/nadcp",
                "VERIFIED_OFFICIAL"
        );
        SourceReferenceDto dahdLsdRef = new SourceReferenceDto(
                "Advisory Guidelines on Lumpy Skin Disease",
                "DAHD & ICAR-National Institute of Veterinary Epidemiology and Disease Informatics (NIVEDI)",
                "Technical Advisory on Capripoxvirus Management and Vector Control 2023",
                "https://nivedi.res.in",
                "VERIFIED_OFFICIAL"
        );
        SourceReferenceDto icarPprRef = new SourceReferenceDto(
                "PPR Eradication Programme Protocols",
                "DAHD & ICAR-Indian Veterinary Research Institute (IVRI)",
                "Clinical Diagnosis and Containment Protocol for Peste des Petits Ruminants",
                "https://ivri.nic.in",
                "VERIFIED_OFFICIAL"
        );
        SourceReferenceDto icarOrfRef = new SourceReferenceDto(
                "Technical Bulletin on Contagious Ecthyma (Orf)",
                "ICAR-Central Institute for Research on Goats (CIRG)",
                "Small Ruminant Poxviral Diagnosis and Zoonotic Biosafety Standards",
                "https://cirg.res.in",
                "VERIFIED_OFFICIAL"
        );
        SourceReferenceDto dahdHsRef = new SourceReferenceDto(
                "Technical Guidelines for Haemorrhagic Septicaemia (HS) Control",
                "DAHD & ICAR-IVRI",
                "Infectious Disease Management in High-Risk Agro-Climatic Zones",
                "https://dahd.nic.in",
                "VERIFIED_OFFICIAL"
        );
        SourceReferenceDto dahdBqRef = new SourceReferenceDto(
                "Protocols for Clostridial Disease Prevention (Black Quarter)",
                "DAHD & ICAR-IVRI",
                "Field Management of Clostridium chauvoei in Cattle",
                "https://dahd.nic.in",
                "VERIFIED_OFFICIAL"
        );
        SourceReferenceDto biosecurityRef = new SourceReferenceDto(
                "National Farm Biosecurity Standards for Livestock Establishments",
                "Department of Animal Husbandry and Dairying (DAHD)",
                "Standard Biosecurity Guidelines for Dairy and Ruminant Farms",
                "https://dahd.nic.in",
                "VERIFIED_OFFICIAL"
        );

        seedFmdKnowledge(dahdFmdRef);
        seedLsdKnowledge(dahdLsdRef);
        seedPprKnowledge(icarPprRef);
        seedOrfKnowledge(icarOrfRef);
        seedHsKnowledge(dahdHsRef);
        seedBqKnowledge(dahdBqRef);
        seedBiosecurityKnowledge(biosecurityRef);
    }

    private void seedFmdKnowledge(SourceReferenceDto dahdFmdRef) {
        // Farmer - EN
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-FMD-FARMER-EN", "FMD", "Foot and Mouth Disease (FMD)",
                List.of("cow", "buffalo", "sheep", "goat", "cattle"), "FARMER", "en",
                "FMD Immediate Farm Care & Containment",
                "Suspected Foot and Mouth Disease (FMD) detected based on oral vesicles, salivation, or lameness in cloven-hoofed animals. Highly contagious viral condition requiring immediate herd isolation.",
                List.of(
                        "Isolate the affected animal immediately in a separate shed away from healthy livestock.",
                        "Provide clean drinking water and soft green fodder or boiled gruel (dalya/kanji) that does not injure mouth sores.",
                        "Gently wash mouth blisters with a mild 1% Potassium Permanganate or 2% Sodium Bicarbonate solution.",
                        "Do not allow the animal to walk on rough, muddy, or stone-filled ground."
                ),
                List.of(
                        "Restrict farm visitors and disinfect boots with a 4% Sodium Carbonate footbath at shed entrance.",
                        "Clean milking equipment thoroughly and milk affected animals last.",
                        "Sprinkle dry slaked lime on shed floors to minimize environmental viral load."
                ),
                "Contact your village veterinary officer immediately for clinical examination. FMD is a notifiable disease.",
                "Differential diagnosis: Vesicular Stomatitis, Bovine Viral Diarrhea. Collect oral vesicular fluid for antigen ELISA/RT-PCR.",
                List.of(dahdFmdRef)
        ));

        // Farmer - MR
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-FMD-FARMER-MR", "FMD", "लाळ्या खुरकूत (FMD)",
                List.of("cow", "buffalo", "sheep", "goat", "cattle"), "FARMER", "mr",
                "लाळ्या खुरकूत: शेतकरी तातडीची काळजी व विलगीकरण",
                "तोंडात फोड, लाळ गळणे किंवा लंगडणे ही लाळ्या खुरकूत (FMD) रोगाची संशयित लक्षणे आहेत. हा अत्यंत वेगाने पसरणारा विषाणूजन्य आजार असल्याने तातडीने विलगीकरण आवश्यक आहे.",
                List.of(
                        "आजारी जनावराला इतर निरोगी जनावरांपासून त्वरित वेगळे बांधा.",
                        "जनावराला मऊ, पाचक खाद्य (उदा. उकडलेली लापशी/कांजी) आणि स्वच्छ ताजे पाणी द्या.",
                        " तोंडातील फोड १% पोटॅशियम परमँगनेट (लाल औषध) किंवा २% खायच्या सोड्याच्या पाण्याने हलक्या हाताने स्वच्छ करा.",
                        "जनावराला चिखलात किंवा खडकाळ रस्त्यावर चालवू नका; पायांना स्वच्छ व कोरडे ठेवा."
                ),
                List.of(
                        "गोठ्याच्या प्रवेशद्वारावर चुन्याची पावडर टाका व जंतुनाशक पायधुणी वापरा.",
                        "दूध काढताना आजारी जनावराचे दूध सर्वात शेवटी काढा आणि भांडी निर्जंतुक करा.",
                        "बाहेरच्या लोकांची गोठ्यातील ये-जा पूर्णपणे थांबवा."
                ),
                "शासकीय पशुवैद्यकीय दवाखान्यात तात्काळ कळवा. डॉक्टरांच्या सल्ल्याशिवाय कोणतेही औषध टोचू नका.",
                "On-site verification and vesicular sample collection required.",
                List.of(dahdFmdRef)
        ));

        // Farmer - HI
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-FMD-FARMER-HI", "FMD", "खुरपका-मुंहपका रोग (FMD)",
                List.of("cow", "buffalo", "sheep", "goat", "cattle"), "FARMER", "hi",
                "खुरपका-मुंहपका (FMD): तत्काल किसान देखभाल एवं अलगाव",
                "मुंह में छाले, लार टपकना और लंगड़ाना खुरपका-मुंहपका (FMD) के लक्षण हैं। यह एक अत्यंत संक्रामक विषाणु जनित रोग है। तुरंत अलगाव आवश्यक है।",
                List.of(
                        "बीमार पशु को स्वस्थ पशुओं से तुरंत अलग बाड़े में रखें।",
                        "मुंह के छालों को 1% पोटेशियम परमैंगनेट (लाल दवा) या 2% मीठे सोडे के घोल से धीरे-धीरे धोएं।",
                        "पशु को नरम, सुपाच्य दलिया और स्वच्छ ताजा पानी दें।",
                        "पशु को कीचड़ और कंकड़ वाली जगह पर न चलने दें।"
                ),
                List.of(
                        "पशुशाला के मुख्य द्वार पर चूने का छिड़काव करें।",
                        "बीमार पशु का दूध सबसे अंत में निकालें और बर्तनों को अच्छी तरह उबालें।",
                        "बाहरी व्यक्तियों का बाड़े में प्रवेश रोकें।"
                ),
                "नजदीकी पशु चिकित्सालय में तुरंत सूचित करें। चिकित्सक के परामर्श के बिना कोई इंजेक्शन न लगाएं।",
                "On-site verification and vesicular sample collection required.",
                List.of(dahdFmdRef)
        ));

        // Vet - EN
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-FMD-VET-EN", "FMD", "Foot and Mouth Disease (FMD)",
                List.of("cow", "buffalo", "sheep", "goat", "cattle"), "VET", "en",
                "FMD Clinical Diagnostic Guidance & Differential",
                "Pyrexia with vesicular eruptions on buccal mucosa, dental pad, and interdigital clefts. High morbidity in cloven-hoofed herds.",
                List.of(
                        "Examine oral cavity for ruptured vesicular ulcers and interdigital coronet lesions.",
                        "Aseptically collect unruptured vesicular fluid or 1-2g epithelial flap into PBS (pH 7.4) with 50% glycerol.",
                        "Apply supportive non-steroidal anti-inflammatory and topical antiseptic dressing to prevent secondary myiasis.",
                        "Administer parenteral broad-spectrum coverage only to treat secondary bacterial complications if clinically indicated."
                ),
                List.of(
                        "Direct immediate farm quarantine and biosecurity boundary enforcement.",
                        "Verify vaccination booster history under NADCP database."
                ),
                "Notify District Animal Disease Surveillance Officer and submit samples to Regional Disease Diagnostic Laboratory (RDDL).",
                "Differential: Swine Vesicular Disease, Vesicular Stomatitis, Bovine Viral Diarrhea (Mucosal Disease).",
                List.of(dahdFmdRef)
        ));

        // Vet - MR
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-FMD-VET-MR", "FMD", "लाळ्या खुरकूत (FMD)",
                List.of("cow", "buffalo", "sheep", "goat", "cattle"), "VET", "mr",
                "लाळ्या खुरकूत: पशुवैद्यकीय नैदानिक तपासणी व नमुना संकलन",
                "तोंडाच्या आतील श्लेष्मल त्वचा, हिरड्या व खुरांच्या बेचक्यात फोड किंवा व्रण (Vesicular lesions) आणि तीव्र ताप. कळपातील उच्च संसर्गजन्य विषाणूजन्य स्थिती.",
                List.of(
                        "तोंडाची पोकळी, हिरड्या व खुरांच्या वरील भागाची सविस्तर तपासणी करा.",
                        "न फुटलेल्या फोडातील द्रव किंवा १-२ ग्रॅम उतींचे नमुने ५०% ग्लिसरॉल बफर (PBS pH 7.4) मध्ये जंतुविरहित पद्धतीने संकलित करा.",
                        "वेदना व ताप नियंत्रणासाठी पशुवैद्यकीय निकषांनुसार उपचार आणि जखमांवर अळ्या रोखण्यासाठी जंतुनाशक मलम लावा.",
                        "जिवाणूजन्य दुय्यम संसर्ग असल्यास प्रत्यक्ष तपासणीनुसार योग्य औषधोपचार करा."
                ),
                List.of(
                        "गोठ्यात तात्काळ जैवसुरक्षा व विलगीकरणाचे निर्देश द्या.",
                        "NADCP प्रणालीअंतर्गत लसीकरण बूस्टर नोंदी तपासा."
                ),
                "जिल्हा रोग नियंत्रण कक्षास त्वरित कळवा आणि नमुने प्रादेशिक रोग अन्वेषण प्रयोगशाळेत (RDDL) पाठवा.",
                "Differential: Vesicular Stomatitis, Bovine Viral Diarrhea. Collect oral vesicular fluid for antigen ELISA/RT-PCR.",
                List.of(dahdFmdRef)
        ));

        // Vet - HI
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-FMD-VET-HI", "FMD", "खुरपका-मुंहपका रोग (FMD)",
                List.of("cow", "buffalo", "sheep", "goat", "cattle"), "VET", "hi",
                "खुरपका-मुंहपका: पशु चिकित्सा नैदानिक परीक्षण एवं नमूना संग्रह",
                "मुख गुहा, मसूड़ों एवं खुरों के बीच छाले, लार गिरना तथा तेज बुखार। खुरपका-मुंहपका की संक्रामक नैदानिक स्थिति।",
                List.of(
                        "मुख गुहा एवं खुरों के बीच के छालों का सावधानीपूर्वक परीक्षण करें।",
                        "अनफूटे छालों का द्रव या 1-2 ग्राम उपकला ऊतक 50% ग्लिसरॉल बफर्ड घोल (PBS pH 7.4) में सुरक्षित एकत्र करें।",
                        "घाव पर मक्खी व कीड़े रोकने हेतु एंटीसेप्टिक स्प्रे एवं दर्द निवारक देखभाल उपलब्ध कराएं।",
                        "द्वितीयक जीवाणु संक्रमण की स्थिति में आवश्यकतानुसार उचित चिकित्सा दें।"
                ),
                List.of(
                        "प्रक्षेत्र में सख्त जैव-सुरक्षा एवं संगरोध सीमाएं लागू कराएं।",
                        "एनएडीसीपी पोर्टल पर टीकाकरण इतिहास का सत्यापन करें।"
                ),
                "जिला पशु रोग निगरानी अधिकारी को सूचित कर नमूने क्षेत्रीय निदान प्रयोगशाला (आरडीडीएल) भेजें।",
                "Differential: Vesicular Stomatitis, Bovine Viral Diarrhea. Collect oral vesicular fluid for antigen ELISA/RT-PCR.",
                List.of(dahdFmdRef)
        ));

        // Officer - EN
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-FMD-OFFICER-EN", "FMD", "Foot and Mouth Disease (FMD)",
                List.of("cow", "buffalo", "sheep", "goat", "cattle"), "OFFICER", "en",
                "FMD District Surveillance & Containment Protocol",
                "Elevated syndromic cluster or AI risk intelligence alert for Foot and Mouth Disease. Requires structured district-level containment without declaring premature outbreak confirmation.",
                List.of(
                        "Mobilize Mobile Veterinary Clinic / Rapid Response Team for on-ground syndromic verification.",
                        "Establish illustrative/configurable surveillance zones (planning defaults: 3 km containment perimeter and 10 km active surveillance zone, subject to field veterinary calibration based on village clusters and animal movement corridors).",
                        "Direct all taluka veterinary dispensaries to initiate daily active search in high-density livestock villages.",
                        "Alert transit check-posts to inspect livestock transport vehicles for cloven-hoofed animals."
                ),
                List.of(
                        "Audit village-level NADCP vaccination coverage and schedule emergency ring vaccination for healthy herds.",
                        "Issue biosecurity circulars to local milk collection centers regarding vessel disinfection."
                ),
                "Escalate laboratory-confirmed cases to State Directorate of Animal Husbandry and update INAPH/NADRES surveillance portal.",
                "Epidemiological notice: Risk index signifies heightened surveillance priority; outbreak confirmation strictly requires laboratory antigen/PCR confirmation.",
                List.of(dahdFmdRef)
        ));

        // Officer - MR
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-FMD-OFFICER-MR", "FMD", "लाळ्या खुरकूत (FMD)",
                List.of("cow", "buffalo", "sheep", "goat", "cattle"), "OFFICER", "mr",
                "लाळ्या खुरकूत: जिल्हा रोग पाळत व नियंत्रण नियोजन",
                "लाळ्या खुरकूत संशयित क्लस्टरसाठी जिल्हास्तरीय पाळत व नियंत्रण उपाययोजना. अधिकृत घोषणा प्रयोगशाळा तपासणीवर अवलंबून आहे.",
                List.of(
                        "प्रत्यक्ष क्षेत्रीय पडताळणीसाठी फिरते पशुवैद्यकीय पथक / शीघ्र प्रतिसाद पथक (RRT) तैनात करा.",
                        "प्राथमिक नियंत्रण नियोजन क्षेत्र (३ किमी अंतर्गत नियंत्रण व १० किमी पाळत क्षेत्र - स्थानिक तपासणीनुसार बदल शक्य) निश्चित करा.",
                        "तालुका पशुवैद्यकीय दवाखान्यांना गावांमध्ये दैनंदिन सक्रिय शोध मोहीम राबविण्याचे निर्देश द्या.",
                        "जनावरांची वाहतूक करणाऱ्या वाहनांची नाक्यांवर तपासणी करा."
                ),
                List.of(
                        "NADCP लसीकरण व्याप्ती तपासा आणि निरोगी जनावरांसाठी रिंग लसीकरण नियोजन करा.",
                        "दूध संकलन केंद्रांना भांडी व वाहनांच्या निर्जंतुकीकरणाचे परिपत्रक जारी करा."
                ),
                "प्रयोगशाळेने निश्चित केलेल्या प्रकरणांची राज्य पशुसंवर्धन आयुक्तालयात नोंद करा.",
                "Epidemiological notice: Risk index signifies heightened surveillance priority; outbreak confirmation strictly requires laboratory antigen/PCR confirmation.",
                List.of(dahdFmdRef)
        ));

        // Officer - HI
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-FMD-OFFICER-HI", "FMD", "खुरपका-मुंहपका रोग (FMD)",
                List.of("cow", "buffalo", "sheep", "goat", "cattle"), "OFFICER", "hi",
                "खुरपका-मुंहपका: जिला निगरानी एवं रोकथाम कार्ययोजना",
                "खुरपका-मुंहपका संदिग्ध क्लस्टर के लिए जिला स्तरीय निगरानी। यह प्रारंभिक संकेत है; आधिकारिक पुष्टि प्रयोगशाला जांच के बाद ही मान्य है।",
                List.of(
                        "धरातलीय सत्यापन हेतु त्वरित प्रतिक्रिया दल (आरआरटी) को तत्काल प्रभावित क्षेत्र में भेजें।",
                        "प्रारंभिक नियंत्रण योजना क्षेत्र (3 किमी आंतरिक नियंत्रण व 10 किमी निगरानी परिधि - भौगोलिक स्थिति अनुसार) स्थापित करें।",
                        "तालुका स्तरीय पशु चिकित्सालयों को गांवों में दैनिक सक्रिय खोज अभियान चलाने का निर्देश दें।",
                        "पशु परिवहन चेक-पोस्टों पर खुरदार पशुओं की सघन जांच सुनिश्चित करें।"
                ),
                List.of(
                        "एनएडीसीपी टीकाकरण कवरेज का ऑडिट करें एवं रिंग टीकाकरण की तैयारी करें।",
                        "दुग्ध शीतलन केंद्रों को बर्तनों के रोगाणुनाशन संबंधी दिशा-निर्देश जारी करें।"
                ),
                "प्रयोगशाला से सत्यापित मामलों की रिपोर्ट राज्य पशुपालन निदेशालय को प्रेषित करें।",
                "Epidemiological notice: Risk index signifies heightened surveillance priority; outbreak confirmation strictly requires laboratory antigen/PCR confirmation.",
                List.of(dahdFmdRef)
        ));
    }

    private void seedLsdKnowledge(SourceReferenceDto dahdLsdRef) {
        // Farmer - EN
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-LSD-FARMER-EN", "LSD", "Lumpy Skin Disease (LSD)",
                List.of("cow", "buffalo", "cattle"), "FARMER", "en",
                "LSD Immediate Farm Care & Vector Defense",
                "Suspected Lumpy Skin Disease (LSD) identified by firm nodular lumps on skin, fever, and enlarged lymph nodes. Transmitted primarily through biting insects (flies, mosquitoes, ticks).",
                List.of(
                        "Isolate the affected cow/buffalo in an insect-proof or mosquito-netted shelter.",
                        "Apply neem oil or herbal fly repellents to protect animals from biting flies and ticks.",
                        "Clean ruptured skin nodules with mild antiseptic lotion and apply fly-repellent wound spray.",
                        "Provide nourishing soft feed and electrolytes to support immune response."
                ),
                List.of(
                        "Burn neem leaves in the evening to generate smoke and repel mosquitoes from the shed.",
                        "Do not share grooming brushes, ropes, or feeding buckets with healthy cattle.",
                        "Quarantine newly purchased livestock for at least 21 days before joining the main herd."
                ),
                "Notify your local veterinarian immediately. Ask about preventive Goat Pox vaccination for healthy cattle in the village.",
                "Capripoxvirus detection by real-time PCR on skin crust biopsies or EDTA blood.",
                List.of(dahdLsdRef)
        ));

        // Farmer - MR
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-LSD-FARMER-MR", "LSD", "लंपी त्वचा रोग (LSD)",
                List.of("cow", "buffalo", "cattle"), "FARMER", "mr",
                "लंपी त्वचा रोग: शेतकरी मार्गदर्शन व कीटक नियंत्रण",
                "जनावरांच्या अंगावर गाठी, ताप आणि सुजलेल्या ग्रंथी ही लंपी त्वचा रोगाची (LSD) संशयित लक्षणे आहेत. हा आजार प्रामुख्याने डास, गोचीड आणि चावणाऱ्या माशांद्वारे पसरतो.",
                List.of(
                        "बाधित जनावराला डास-माशांपासून सुरक्षित ठेवण्यासाठी मच्छरदाणी किंवा जाळी असलेल्या गोठ्यात वेगळे बांधा.",
                        "जनावरांच्या अंगावर कडुनिंबाचे तेल लावा किंवा माशा पळवणारी औषधे फवारा.",
                        "फुटलेल्या गाठींवर हळद व खोबरेल तेलाचा लेप किंवा जंतुनाशक मलम लावा.",
                        "जनावराला भरपूर पिण्याचे पाणी आणि सुपाच्य पौष्टिक चारा द्या."
                ),
                List.of(
                        "संध्याकाळी गोठ्यात कडुनिंबाचा धूर करून डास-माशांचा प्रादुर्भाव कमी करा.",
                        "गोठ्यातील चिखल, शेण त्वरित स्वच्छ करून कोरडे ठेवा.",
                        "निरोगी जनावरांना लंपी प्रतिबंधक लस (गोट पॉक्स लस) देण्यासाठी पशुवैद्यकीय दवाखान्याशी संपर्क साधा."
                ),
                "स्थानिक पशुवैद्यकीय अधिकाऱ्यांना तात्काळ माहिती द्या. स्वतः कोणतेही औषध टोचू नका.",
                "Field evaluation and sample submission required.",
                List.of(dahdLsdRef)
        ));

        // Farmer - HI
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-LSD-FARMER-HI", "LSD", "लंपी त्वचा रोग (LSD)",
                List.of("cow", "buffalo", "cattle"), "FARMER", "hi",
                "लंपी त्वचा रोग: किसान प्राथमिक देखभाल एवं मक्खी-मच्छर नियंत्रण",
                "पशुओं की त्वचा पर गांठें, बुखार एवं लिम्फ ग्रंथियों में सूजन लंपी त्वचा रोग (LSD) के लक्षण हैं। यह मक्खियों, मच्छरों एवं चिचड़ों द्वारा फैलता है।",
                List.of(
                        "बीमार पशु को जालीदार या मच्छरदानी वाले बाड़े में तुरंत अलग रखें।",
                        "मक्खी-मच्छर भगाने के लिए नीम का तेल लगाएं या हर्बल स्प्रे का प्रयोग करें।",
                        "फूटी हुई गांठों को हल्के एंटीसेप्टिक लोशन से साफ कर मक्खी-रोधी मलहम लगाएं।",
                        "पशु को ताजा पानी, दलिया और इलेक्ट्रोलाइट्स दें।"
                ),
                List.of(
                        "शाम के समय बाड़े में नीम की सूखी पत्तियों का धुआं करें।",
                        "बीमार पशु के बर्तन, रस्सियां व चारा अन्य पशुओं से अलग रखें।",
                        "स्वस्थ पशुओं में टीकाकरण हेतु नजदीकी पशु चिकित्सालय से संपर्क करें।"
                ),
                "तत्काल स्थानीय पशु चिकित्सक को सूचित करें। खुद से कोई इंजेक्शन न लगाएं।",
                "Field evaluation and sample submission required.",
                List.of(dahdLsdRef)
        ));

        // Vet - EN
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-LSD-VET-EN", "LSD", "Lumpy Skin Disease (LSD)",
                List.of("cow", "buffalo", "cattle"), "VET", "en",
                "LSD Clinical Assessment & Supportive Management",
                "Bovine Capripoxvirus infection characterized by 2-5 cm circumscribed cutaneous nodules, lymphadenopathy, and pyrexia.",
                List.of(
                        "Perform physical palpation of prescapular, precrural, and parotid lymph nodes.",
                        "Collect skin scab biopsies in sterile dry containers for real-time Capripoxvirus PCR.",
                        "Prescribe antipyretics for fever control and topical antiseptic/fly repellent for ulcerative lesions.",
                        "Supportive fluid therapy in dehydrated cases; avoid immunosuppressive corticosteroid therapy."
                ),
                List.of(
                        "Coordinate ring vaccination with homologous Goat Pox vaccine (10^3.5 TCID50) in non-affected cattle within 5 km.",
                        "Enforce strict biosecurity and farm-level vector eradication."
                ),
                "Submit PCR samples to designated state diagnostic laboratory; record on national animal disease surveillance portal.",
                "Differential: Pseudo-lumpy skin disease (Bovine Herpesvirus 2), Dermatophilosis, Demodicosis.",
                List.of(dahdLsdRef)
        ));

        // Vet - MR
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-LSD-VET-MR", "LSD", "लंपी त्वचा रोग (LSD)",
                List.of("cow", "buffalo", "cattle"), "VET", "mr",
                "लंपी त्वचा रोग: क्लिनिकल निदान व लक्षणोपचार मार्गदर्शन",
                "कॅप्रिपॉक्स विषाणू संसर्ग: त्वचेवर २-५ सेमी आकाराच्या गाठी, लसिका ग्रंथींची सूज (Lymphadenopathy) आणि तीव्र ताप.",
                List.of(
                        "प्रीस्कॅप्युलर व प्रीक्रुरल ग्रंथींची प्रत्यक्ष तपासणी करा.",
                        "रिअल-टाइम पीसीआर तपासणीसाठी निर्जंतुक बाटलीत कोरड्या खपल्यांचे नमुने संकलित करा.",
                        "ताप नियंत्रणासाठी वेदनाशामक/तापशामक आणि व्रणांवर जंतुनाशक मलमपट्टी करा.",
                        "कॉर्टिकोस्टेरॉइड्सचा (Corticosteroids) वापर पूर्णपणे टाळा; आवश्यकतेनुसार द्रव चिकित्सा द्या."
                ),
                List.of(
                        "५ किमी परिघातील निरोगी जनावरांसाठी गोट पॉक्स लस (Goat Pox vaccine 10^3.5 TCID50) रिंग लसीकरण समन्वय साधा.",
                        "गोठ्यात कीटक नियंत्रण व कडक जैवसुरक्षा लागू करा."
                ),
                "राज्य निदान प्रयोगशाळेत नमुने पाठवून राष्ट्रीय रोग पाळत प्रणालीवर नोंद करा.",
                "Differential: Pseudo-lumpy skin disease (Bovine Herpesvirus 2), Dermatophilosis, Demodicosis.",
                List.of(dahdLsdRef)
        ));

        // Vet - HI
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-LSD-VET-HI", "LSD", "लंपी त्वचा रोग (LSD)",
                List.of("cow", "buffalo", "cattle"), "VET", "hi",
                "लंपी त्वचा रोग: पशु चिकित्सा नैदानिक मूल्यांकन एवं सहायक प्रबंधन",
                "बोवाइन कैप्रीपॉक्स वायरस संक्रमण: त्वचा पर 2-5 सेमी की गांठें, लिम्फैडेनोपैथी एवं तेज बुखार।",
                List.of(
                        "प्रीस्कैपुलर एवं प्रीक्रूरल लिम्फ नोड्स की जांच करें।",
                        "कैप्रीपॉक्स वायरस रियल-टाइम पीसीआर जांच हेतु सूखी पपड़ियों का नमूना एकत्र करें।",
                        "ज्वर नियंत्रण हेतु एंटीपायरेटिक्स एवं छालों पर एंटीसेप्टिक लेप का प्रयोग करें।",
                        "प्रतिरक्षा-दमनकारी कॉर्टिकोस्टेरॉइड्स का प्रयोग कदापि न करें।"
                ),
                List.of(
                        "आस-पास के 5 किमी दायरे में स्वस्थ गोजातीय पशुओं हेतु गोट पॉक्स वैक्सीन द्वारा रिंग टीकाकरण का समन्वय करें।",
                        "प्रक्षेत्र में कठोर जैव-सुरक्षा एवं कीट उन्मूलन सुनिश्चित करें।"
                ),
                "नामित राज्य रोग निदान प्रयोगशाला को पीसीआर नमूने प्रेषित करें।",
                "Differential: Pseudo-lumpy skin disease (Bovine Herpesvirus 2), Dermatophilosis, Demodicosis.",
                List.of(dahdLsdRef)
        ));

        // Officer - EN
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-LSD-OFFICER-EN", "LSD", "Lumpy Skin Disease (LSD)",
                List.of("cow", "buffalo", "cattle"), "OFFICER", "en",
                "LSD District Vector Surveillance & Vaccination Protocol",
                "Epidemiological alert for Lumpy Skin Disease in district. Vector proliferations and livestock density require proactive surveillance.",
                List.of(
                        "Alert taluka livestock development officers to inspect weekly animal markets and dairy clusters.",
                        "Enforce temporary ban on interstate/inter-district cattle movement from affected talukas.",
                        "Coordinate with local gram panchayats for village fogging and insecticidal spray in community cattle sheds."
                ),
                List.of(
                        "Verify cold chain readiness and deploy Goat Pox vaccine reserves to vulnerable dairy belts.",
                        "Organize awareness campaigns on vector mitigation through print, digital, and mobile channels."
                ),
                "Report daily syndromic surveillance figures to State Animal Husbandry Commissionerate.",
                "Surveillance note: Elevated risk score is a triage priority signal; official outbreak declaration requires state notification.",
                List.of(dahdLsdRef)
        ));

        // Officer - MR
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-LSD-OFFICER-MR", "LSD", "लंपी त्वचा रोग (LSD)",
                List.of("cow", "buffalo", "cattle"), "OFFICER", "mr",
                "लंपी त्वचा रोग: जिल्हा कीटक पाळत व लसीकरण नियोजन",
                "जिल्ह्यात लंपी त्वचा रोगाचा संशयित प्रसार रोखण्यासाठी कीटक नियंत्रण, जनावरांची वाहतूक बंदी व लसीकरण मोहीम नियोजन.",
                List.of(
                        "तालुका पशुधन अधिकाऱ्यांना आठवडे बाजार व दुग्ध उत्पादक पट्ट्यांची पाहणी करण्याचे निर्देश द्या.",
                        "बाधित तालुक्यांमधून इतरत्र जनावरांच्या वाहतुकीवर तात्पुरती बंदी घाला.",
                        "ग्रामपंचायतींच्या मदतीने गोठ्यांमध्ये धुरळणी व कीटकनाशक फवारणी मोहीम राबवा."
                ),
                List.of(
                        "गोट पॉक्स लस साठा व शीतसाखळी (Cold chain) सज्जतेची खात्री करा.",
                        "कीटक नियंत्रणाबाबत स्थानिक भाषेत शेतकरी जनजागृती मोहीम राबवा."
                ),
                "दैनंदिन लक्षण सर्वेक्षण आकडेवारी राज्य पशुसंवर्धन आयुक्तालयास सादर करा.",
                "Surveillance note: Elevated risk score is a triage priority signal; official outbreak declaration requires state notification.",
                List.of(dahdLsdRef)
        ));

        // Officer - HI
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-LSD-OFFICER-HI", "LSD", "लंपी त्वचा रोग (LSD)",
                List.of("cow", "buffalo", "cattle"), "OFFICER", "hi",
                "लंपी त्वचा रोग: जिला कीट नियंत्रण एवं टीकाकरण प्रोटोकॉल",
                "जिले में लंपी त्वचा रोग के प्रसार की रोकथाम हेतु कीट निगरानी एवं सक्रिय टीकाकरण प्रबंधन।",
                List.of(
                        "तालुका पशु विकास अधिकारियों को साप्ताहिक पशु हाट एवं डेयरी क्षेत्रों का सघन निरीक्षण करने का निर्देश दें।",
                        "संक्रमित क्षेत्रों से पशुओं के अंतर्जनपदीय आवागमन पर अस्थायी प्रतिबंध लगाएं।",
                        "पंचायतों के सहयोग से पशु बाड़ों में कीटनाशक छिड़काव एवं फॉगिंग कराएं।"
                ),
                List.of(
                        "गोट पॉक्स वैक्सीन की उपलब्धता एवं कोल्ड-चेन व्यवस्था का सत्यापन करें।",
                        "प्रचार माध्यमों से किसानों में कीट नियंत्रण जागरूकता अभियान चलाएं।"
                ),
                "दैनिक निगरानी रिपोर्ट राज्य पशुपालन मुख्यालय को नियमित भेजें।",
                "Surveillance note: Elevated risk score is a triage priority signal; official outbreak declaration requires state notification.",
                List.of(dahdLsdRef)
        ));
    }

    private void seedPprKnowledge(SourceReferenceDto icarPprRef) {
        // Farmer - EN
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-PPR-FARMER-EN", "PPR", "Peste des Petits Ruminants (PPR / Goat Plague)",
                List.of("goat", "sheep"), "FARMER", "en",
                "PPR Immediate Care & Hydration in Goats",
                "High fever, mouth erosions, foul-smelling diarrhea, and nasal discharge in goats or sheep indicate suspected PPR (Goat Plague). Severe dehydration can occur rapidly.",
                List.of(
                        "Isolate the sick goat/sheep immediately in a warm, dry, sheltered pen.",
                        "Give Oral Rehydration Salts (ORS) or boiled water with salt and jaggery frequently to prevent fatal dehydration.",
                        "Clean crusty nasal and eye discharge using a clean warm cloth.",
                        "Feed soft cooked rice gruel or fresh tender tree leaves."
                ),
                List.of(
                        "Stop grazing sick goats in communal pastures with other flocks.",
                        "Disinfect feeding and watering pans with hot water and bleaching powder.",
                        "Ensure all healthy goats above 3 months of age are vaccinated with PPR vaccine."
                ),
                "Contact the village veterinarian immediately. PPR spreads very rapidly among small ruminants.",
                "Swabs (conjunctival, nasal, buccal) and EDTA blood for RT-PCR. Differential with Orf, Pasteurellosis.",
                List.of(icarPprRef)
        ));

        // Farmer - MR
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-PPR-FARMER-MR", "PPR", "शेळी-मेंढी प्लेग (PPR)",
                List.of("goat", "sheep"), "FARMER", "mr",
                "शेळी-मेंढी प्लेग (PPR): तातडीची काळजी व उपाय",
                "शेळ्या-मेंढ्यांमध्ये तीव्र ताप, तोंड येणे, दुर्गंधीयुक्त पातळ संडास आणि नाकातून शेंबूड येणे ही पीपीआर (PPR) रोगाची संशयित लक्षणे आहेत. यामुळे जनावरे लवकर निर्जलीकरणामुळे दगावू शकतात.",
                List.of(
                        "आजारी शेळी-मेंढीला इतर जनावरांपासून त्वरित कोरड्या व उबदार जागेत वेगळे ठेवा.",
                        "जनावराला वारंवार ओआरएस (ORS) चे पाणी किंवा मीठ-गूळ-पाण्याचे मिश्रण पाजा.",
                        "तोंडातील व्रण हलक्या हाताने स्वच्छ करा आणि मऊ लापशी खाऊ घाला.",
                        "नाका-डोळ्यांतील स्राव कोमट पाण्याने स्वच्छ करा."
                ),
                List.of(
                        "आजारी जनावरांना सामायिक कुरणात चरायला पाठवू नका.",
                        "पाण्याची व चाऱ्याची भांडी गरम पाण्याने व चुन्याने धुवा.",
                        "गोठ्यातील इतर निरोगी शेळ्या-मेंढ्यांना पीपीआर लस टोचून घ्या."
                ),
                "शासकीय पशुवैद्यकीय अधिकाऱ्यांना तात्काळ बोलवा. योग्य वेळी उपचार न मिळाल्यास मृत्यूदर जास्त असतो.",
                "Laboratory RT-PCR confirmation advised.",
                List.of(icarPprRef)
        ));

        // Farmer - HI
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-PPR-FARMER-HI", "PPR", "बकरी-भेड़ प्लेग (PPR)",
                List.of("goat", "sheep"), "FARMER", "hi",
                "बकरी-भेड़ प्लेग (PPR): किसान आपातकालीन देखभाल एवं पुनर्जलीकरण",
                "बकरियों एवं भेड़ों में तेज बुखार, मुंह में छाले, बदबूदार दस्त तथा आंख-नाक से स्राव पीपीआर (PPR) के लक्षण हैं। निर्जलीकरण से बचाव हेतु तत्काल देखभाल आवश्यक है।",
                List.of(
                        "बीमार बकरी/भेड़ को तुरंत गर्म, सूखे एवं हवादार बाड़े में अलग रखें।",
                        "गंभीर निर्जलीकरण रोकने के लिए ओआरएस (ORS) या उबले पानी में नमक-गुड़ मिलाकर बार-बार पिलाएं।",
                        "आंख और नाक के पपड़ीदार स्राव को साफ गुनगुने कपड़े से धीरे-धीरे पोंछें।",
                        "मुलायम पका हुआ दलिया, चावल का मांड या कोमल पत्तियां खाने को दें।"
                ),
                List.of(
                        "बीमार बकरियों को अन्य झुंडों के साथ सार्वजनिक चरागाहों में न भेजें।",
                        "खाने व पानी के बर्तनों को गर्म पानी और ब्लीचिंग पाउडर से कीटाणुमुक्त करें।",
                        "3 माह से अधिक उम्र के स्वस्थ पशुओं में पीपीआर का टीका अवश्य लगवाएं।"
                ),
                "ग्राम पशु चिकित्सक को तुरंत बुलाएं। छोटे जुगाली करने वाले पशुओं में यह बीमारी बहुत तेजी से फैलती है।",
                "Swabs (conjunctival, nasal, buccal) and EDTA blood for RT-PCR. Differential with Orf, Pasteurellosis.",
                List.of(icarPprRef)
        ));

        // Vet - EN
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-PPR-VET-EN", "PPR", "Peste des Petits Ruminants (PPR / Goat Plague)",
                List.of("goat", "sheep"), "VET", "en",
                "PPR Clinical Diagnosis & Supportive Resuscitation",
                "Small ruminant Morbillivirus causing acute pyrexia, catarrhal oculonasal discharge, necrotizing erosive stomatitis, and enteritis leading to rapid hypovolemia.",
                List.of(
                        "Inspect oral cavity for necrotic caseous pseudo-membranes on palate and gingiva.",
                        "Collect ocular/nasal/oral swabs in viral transport medium and EDTA whole blood during pyrexic phase for RT-PCR.",
                        "Administer aggressive oral and parenteral electrolyte replacement therapy to restore fluid volume.",
                        "Parenteral broad-spectrum antibacterial coverage only if clinically indicated to prevent secondary bacterial bronchopneumonia."
                ),
                List.of(
                        "Impose strict flock isolation and stop shared pasture grazing.",
                        "Audit PPR live attenuated vaccine coverage in target village flocks."
                ),
                "Submit diagnostic specimens to State Veterinary Biologicals / Diagnostic Institute.",
                "Differential: Contagious Ecthyma (Orf), Pasteurellosis, Sheep/Goat Pox, Coccidiosis.",
                List.of(icarPprRef)
        ));

        // Vet - MR
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-PPR-VET-MR", "PPR", "शेळी-मेंढी प्लेग (PPR)",
                List.of("goat", "sheep"), "VET", "mr",
                "पीपीआर रोग: क्लिनिकल निदान व पुनर्जलीकरण उपचार",
                "मॉर्बिलीव्हायरस संसर्ग: तीव्र ताप, डोळे-नाकातून स्राव, तोंडातील व्रण आणि अतिसारामुळे होणारे जलद निर्जलीकरण.",
                List.of(
                        "तोंडातील हिरड्या, टाळू व जिभेवरील व्रणांची बारकाईने तपासणी करा.",
                        "ताप असताना आरटी-पीसीआर तपासणीसाठी डोळे, नाक व तोंडातील स्वॅब आणि ईडीटीए रक्त नमुने घ्या.",
                        "निर्जलीकरण रोखण्यासाठी सलाइन/इलेक्ट्रोलाइट्सची जलद भरपाई करा.",
                        "फुप्फुसाचा दुय्यम जिवाणू संसर्ग रोखण्यासाठी आवश्यकतेनुसार योग्य वैद्यकीय सहाय्य द्या."
                ),
                List.of(
                        "कळपाचे तात्काळ विलगीकरण करून सामायिक चराई बंद करा.",
                        "गावातील ३ महिन्यांवरील शेळ्या-मेंढ्यांच्या पीपीआर लसीकरणाची खात्री करा."
                ),
                "नमुने राज्य पशुवैद्यकीय रोग अन्वेषण प्रयोगशाळेस पाठवून पोर्टलवर नोंद करा.",
                "Differential: Contagious Ecthyma (Orf), Pasteurellosis, Sheep/Goat Pox, Coccidiosis.",
                List.of(icarPprRef)
        ));

        // Vet - HI
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-PPR-VET-HI", "PPR", "बकरी-भेड़ प्लेग (PPR)",
                List.of("goat", "sheep"), "VET", "hi",
                "पीपीआर रोग: नैदानिक परीक्षण एवं पुनर्जलीकरण प्रबंधन",
                "मॉर्बिलीवायरस जनित तीव्र ज्वर, म्यूकोपुरुलेंट स्राव, क्षयकारी मुखपाक एवं गंभीर दस्त जिससे तीव्र निर्जलीकरण होता है।",
                List.of(
                        "मुख गुहा, मसूड़ों एवं तालु पर बने घावों की स्थिति का परीक्षण करें।",
                        "ज्वर अवस्था में आरटी-पीसीआर जांच हेतु नेत्र, नासिका स्वैब एवं ईडीटीए रक्त नमूना एकत्र करें।",
                        "इलेक्ट्रोलाइट्स एवं तरल चिकित्सा द्वारा त्वरित पुनर्जलीकरण सुनिश्चित करें।",
                        "द्वितीयक जीवाणु संक्रमण रोकने हेतु पशु चिकित्सक द्वारा आवश्यक सहायक उपचार दिया जाए।"
                ),
                List.of(
                        "संक्रमित झुंड का सख्त अलगाव सुनिश्चित करें एवं सामूहिक चराई रोकें।",
                        "क्षेत्र में 3 माह से अधिक उम्र के पशुओं में पीपीआर टीकाकरण स्थिति की समीक्षा करें।"
                ),
                "परीक्षण हेतु नमूने राज्य स्तरीय पशु रोग निदान केंद्र को भेजें।",
                "Differential: Contagious Ecthyma (Orf), Pasteurellosis, Sheep/Goat Pox, Coccidiosis.",
                List.of(icarPprRef)
        ));

        // Officer - EN
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-PPR-OFFICER-EN", "PPR", "Peste des Petits Ruminants (PPR / Goat Plague)",
                List.of("goat", "sheep"), "OFFICER", "en",
                "PPR Small Ruminant Quarantine & Eradication Drive",
                "Cluster alert for Peste des Petits Ruminants under National PPR Eradication Programme. Requires flock movement controls and targeted vaccination.",
                List.of(
                        "Direct field veterinary dispensaries to initiate immediate syndromic search in shepherd flocks.",
                        "Implement temporary movement restrictions on small ruminant transport along affected migratory routes.",
                        "Deploy Rapid Response Teams for epidemiological survey and diagnostic sample dispatch."
                ),
                List.of(
                        "Coordinate ring vaccination campaign with PPR live attenuated vaccine (Sungri 96 strain) covering all healthy small ruminants above 3 months in surrounding 5 km radius.",
                        "Issue biosecurity advisories to livestock markets and migratory pastoralists."
                ),
                "Submit weekly syndromic reports and laboratory confirmations to National PPR Eradication Cell.",
                "Target: National PPR Eradication Programme 2030 roadmap compliance.",
                List.of(icarPprRef)
        ));

        // Officer - MR
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-PPR-OFFICER-MR", "PPR", "शेळी-मेंढी प्लेग (PPR)",
                List.of("goat", "sheep"), "OFFICER", "mr",
                "पीपीआर रोग: कळप विलगीकरण व लसीकरण मोहीम नियोजन",
                "राष्ट्रीय पीपीआर निर्मूलन कार्यक्रमांतर्गत शेळ्या-मेंढ्यांमधील रोगाचा प्रसार रोखण्यासाठी जिल्हास्तरीय नियोजन.",
                List.of(
                        "तालुका दवाखान्यांना मेंढपाळ व शेळीपालकांच्या कळपांची सक्रिय पाहणी करण्याचे निर्देश द्या.",
                        "बाधित परिसरातील शेळ्या-मेंढ्यांच्या वाहतुकीवर तात्पुरती निर्बंध लावा.",
                        "क्षेत्रीय नमुना संकलनासाठी शीघ्र प्रतिसाद पथक रवाना करा."
                ),
                List.of(
                        "५ किमी परिघातील ३ महिन्यांवरील सर्व निरोगी शेळ्या-मेंढ्यांसाठी पीपीआर लस मोहीम राबवा.",
                        "आठवडे बाजार व मेंढपाळ बांधवांसाठी जैवसुरक्षा मार्गदर्शक सूचना जारी करा."
                ),
                "साप्ताहिक सर्वेक्षण अहवाल राज्य पीपीआर निर्मूलन समन्वय कक्षास सादर करा.",
                "Target: National PPR Eradication Programme 2030 roadmap compliance.",
                List.of(icarPprRef)
        ));

        // Officer - HI
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-PPR-OFFICER-HI", "PPR", "बकरी-भेड़ प्लेग (PPR)",
                List.of("goat", "sheep"), "OFFICER", "hi",
                "पीपीआर रोग: झुंड संगरोध एवं रिंग टीकाकरण कार्ययोजना",
                "राष्ट्रीय पीपीआर उन्मूलन कार्यक्रम के तहत भेड़-बकरियों में संक्रामक प्रसार रोकने हेतु जिला कार्ययोजना।",
                List.of(
                        "क्षेत्रीय पशु चिकित्सालयों को पशुपालक झुंडों में सक्रिय खोज अभियान चलाने का निर्देश दें।",
                        "प्रभावित चरागाह मार्गों एवं पशु परिवहन पर अस्थायी प्रतिबंध लागू करें।",
                        "धरातलीय सर्वेक्षण एवं नमूना संग्रहण हेतु त्वरित प्रतिक्रिया दल तैनात करें।"
                ),
                List.of(
                        "प्रभावित क्षेत्र के 5 किमी दायरे में 3 माह से ऊपर के सभी स्वस्थ पशुओं में पीपीआर रिंग टीकाकरण कराएं।",
                        "पशु हाटों एवं प्रवासी चरवाहों के लिए जैव-सुरक्षा परामर्श जारी करें।"
                ),
                "साप्ताहिक प्रगति रिपोर्ट राज्य पीपीआर निगरानी सेल को प्रेषित करें।",
                "Target: National PPR Eradication Programme 2030 roadmap compliance.",
                List.of(icarPprRef)
        ));
    }

    private void seedOrfKnowledge(SourceReferenceDto icarOrfRef) {
        // Farmer - EN
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-ORF-FARMER-EN", "ORF", "Contagious Ecthyma (Orf / Scabby Mouth)",
                List.of("goat", "sheep"), "FARMER", "en",
                "Orf Scabby Mouth Care & Zoonotic Precautions",
                "Crusty proliferative scabs and papules around lips, nostrils, and oral commissures in sheep and goats. CAUTION: Zoonotic condition that can infect human hands.",
                List.of(
                        "Wear protective rubber gloves when examining or applying medication to avoid human skin infection.",
                        "Isolate affected lambs/kids in a separate dry enclosure.",
                        "Apply mild antiseptic glycerin-iodine or 1% gentian violet paint to crusty lesions.",
                        "Feed soft nourishing mash or gruel as suckling/eating is painful."
                ),
                List.of(
                        "Wash hands thoroughly with antiseptic soap after tending to infected animals.",
                        "Disinfect feeding troughs and hurdles with 2% sodium hypochlorite.",
                        "Avoid rough abrasive thorns or pastures that cause lip micro-injuries."
                ),
                "Consult the local veterinary dispensary if secondary maggot infection (myiasis) develops or lesions spread.",
                "Parapoxvirus identification. Differential: PPR, Sheep Pox. High zoonotic risk for caretakers.",
                List.of(icarOrfRef)
        ));

        // Farmer - MR
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-ORF-FARMER-MR", "ORF", "बोकड/करडू तोंडखुरी (Orf)",
                List.of("goat", "sheep"), "FARMER", "mr",
                "करडू तोंडखुरी (Orf): तातडीची काळजी व मानवी खबरदारी",
                "शेळ्या-मेंढ्यांच्या ओठांभोवती आणि तोंडावर जाड खपल्या, फोड येणे ही 'ऑर्फ' (Orf / तोंडखुरी) रोगाची लक्षणे आहेत. खबरदारी: हा रोग मानवाच्या हातावरही पसरू शकतो!",
                List.of(
                        "जनावरांना स्पर्श करताना किंवा मलम लावताना हातात रबरी हातमोजे (Gloves) नक्की घाला.",
                        "आजारी करडांना/मेंढ्यांना स्वतंत्र कोरड्या जागेत वेगळे ठेवा.",
                        "ओठांवरील खपल्यांवर ग्लिसरीन-आयोडीन किंवा १% जंतुनाशक मलम लावा.",
                        "जनावराला मऊ आणि थंड लापशी खाऊ घाला कारण तोंडाला वेदना होतात."
                ),
                List.of(
                        "जनावराला हात लावल्यानंतर हात साबणाने स्वच्छ धुवा.",
                        "पाण्याची भांडी नियमित स्वच्छ ठेवा.",
                        "काटेरी कुरणात चरण्यास मनाई करा ज्यामुळे ओठांना जखमा होतात."
                ),
                "जखमेत अळ्या पडल्यास किंवा जास्त संसर्ग झाल्यास पशुवैद्यकीय डॉक्टरांशी संपर्क साधा.",
                "Zoonotic caution: Parapoxvirus. Wear PPE during sampling.",
                List.of(icarOrfRef)
        ));

        // Farmer - HI
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-ORF-FARMER-HI", "ORF", "संक्रामक मुँहपका (Orf / Scabby Mouth)",
                List.of("goat", "sheep"), "FARMER", "hi",
                "संक्रामक मुँहपका (Orf): किसान देखभाल एवं जूनोटिक सावधानी",
                "भेड़-बकरियों के होंठों, नथुनों व चेहरे पर पपड़ीदार फोड़े-फुंसियां 'ऑर्फ' (Orf) के लक्षण हैं। सावधानी: यह बीमारी इंसानों के हाथों में भी फैल सकती है!",
                List.of(
                        "पशुओं को छूते या दवा लगाते समय रबर के दस्ताने (Gloves) अनिवार्य रूप से पहनें।",
                        "बीमार मेमनों/बकरियों को अलग सूखे बाड़े में रखें।",
                        "होंठों की पपड़ियों पर ग्लिसरीन-आयोडीन का घोल या 1% जेंटियन वॉयलेट लोशन लगाएं।",
                        "मुलायम दलिया या उबला हुआ मांड खिलाएं क्योंकि चबाने में दर्द होता है।"
                ),
                List.of(
                        "पशुओं की देखभाल के बाद हाथों को साबुन और साफ पानी से अच्छी तरह धोएं।",
                        "कांटेदार झाड़ियों या खुरदरे चरागाहों में चराई से बचाएं जिससे होंठों पर खरोंच न आए।",
                        "चारा-पानी के बर्तनों को नियमित रोगाणुमुक्त करें।"
                ),
                "घाव में कीड़े (अगाड़ी) पड़ने या संक्रमण बढ़ने पर तुरंत पशु चिकित्सक से संपर्क करें।",
                "Parapoxvirus identification. Differential: PPR, Sheep Pox. High zoonotic risk for caretakers.",
                List.of(icarOrfRef)
        ));

        // Vet - EN
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-ORF-VET-EN", "ORF", "Contagious Ecthyma (Orf / Scabby Mouth)",
                List.of("goat", "sheep"), "VET", "en",
                "Orf Clinical Differential & Zoonotic Management",
                "Parapoxvirus infection producing proliferative, verrucose, scabby lesions at oral mucocutaneous junctions in lambs and kids. ZOONOTIC hazard.",
                List.of(
                        "Wear protective gloves and barrier attire during clinical examination and crust manipulation.",
                        "Collect dry scab material into sterile dry tube for PCR or transmission electron microscopy.",
                        "Apply topical antiseptic dressing (glycerin-iodine or mild astringent lotion) and wound spray to prevent secondary fly strike (myiasis).",
                        "Advise flock caretaker on barrier hand hygiene and barrier nursing."
                ),
                List.of(
                        "Enforce shed quarantine and prevent nursing kids with oral lesions from suckling healthy dams to avoid teat transmission.",
                        "Disinfect feeding hurdles and gates with 2% sodium hypochlorite."
                ),
                "Report severe atypical outbreak clusters to CIRG / State Veterinary Institute.",
                "Differential: Sheep/Goat Pox, PPR, Staphylococcal dermatitis, Dermatophilosis. High zoonotic transmission potential.",
                List.of(icarOrfRef)
        ));

        // Vet - MR
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-ORF-VET-MR", "ORF", "बोकड/करडू तोंडखुरी (Orf)",
                List.of("goat", "sheep"), "VET", "mr",
                "ऑर्फ रोग: क्लिनिकल निदान व मानवी सुरक्षा मार्गदर्शन",
                "पॅरापॉक्स विषाणू संसर्ग: ओठ, नाक व तोंडाच्या त्वचेवर जाड खपल्या व व्रण. मानवी संसर्गाचा (Zoonotic) तीव्र धोका.",
                List.of(
                        "तपासणी व नमुना घेताना रबरी हातमोजे व संरक्षक साधने अनिवार्यपणे वापरा.",
                        "पीसीआर तपासणीसाठी निर्जंतुक बाटलीत खपल्यांचे नमुने संकलित करा.",
                        "जखमेवर ग्लिसरीन-आयोडीन व माशा बसू नये म्हणून अळीनाशक मलमपट्टी करा.",
                        "कळप मालकास हात धुणे व वैयक्तिक सुरक्षेबाबत स्पष्ट सूचना द्या."
                ),
                List.of(
                        "बाधित करडांना निरोगी मादीचे दूध पिण्यापासून रोखा (कासेवर संसर्ग टाळण्यासाठी).",
                        "गोठ्यातील भांडी २% सोडियम हायपोक्लोराइटने निर्जंतुक करा."
                ),
                "अस्वाभाविक संसर्ग आढळल्यास केंद्रीय शेळी संशोधन संस्था (CIRG) किंवा राज्य प्रयोगशाळेस कळवा.",
                "Differential: Sheep/Goat Pox, PPR, Staphylococcal dermatitis. Parapoxvirus confirmed by PCR.",
                List.of(icarOrfRef)
        ));

        // Vet - HI
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-ORF-VET-HI", "ORF", "संक्रामक मुँहपका (Orf / Scabby Mouth)",
                List.of("goat", "sheep"), "VET", "hi",
                "ऑर्फ रोग: नैदानिक विभेदक निदान एवं जूनोटिक सुरक्षा",
                "पैरापॉक्स वायरस संक्रमण: होंठों व नथुनों पर अत्यधिक पपड़ीदार एवं प्रोलिफेरेटिव घाव। जूनोटिक संचरण का उच्च जोखिम।",
                List.of(
                        "नैदानिक परीक्षण एवं नमूना लेते समय रबर के दस्ताने अनिवार्य रूप से पहनें।",
                        "पीसीआर जांच हेतु बाँझ सूखी शीशी में पपड़ियों का नमूना एकत्र करें।",
                        "घाव पर मक्खी व कीड़े रोकने हेतु एंटीसेप्टिक स्प्रे एवं ग्लिसरीन-आयोडीन का प्रयोग करें।",
                        "पशुपालक को व्यक्तिगत स्वच्छता एवं हाथों के रोगाणुनाशन के निर्देश दें।"
                ),
                List.of(
                        "स्तन पर घाव से बचाव हेतु संक्रमित मेमनों को स्वस्थ बकरियों का दूध पीने से अलग रखें।",
                        "चारा बर्तनों को 2% सोडियम हाइपोक्लोराइट घोल से विसंक्रमित करें।"
                ),
                "गंभीर प्रसार की स्थिति में सीआईआरजी अथवा राज्य पशु रोग प्रयोगशाला को सूचित करें।",
                "Differential: Sheep/Goat Pox, PPR, Staphylococcal dermatitis. Parapoxvirus confirmed by PCR.",
                List.of(icarOrfRef)
        ));

        // Officer - EN
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-ORF-OFFICER-EN", "ORF", "Contagious Ecthyma (Orf / Scabby Mouth)",
                List.of("goat", "sheep"), "OFFICER", "en",
                "Orf Zoonotic Biosafety & Pastoral Surveillance",
                "Pastoral flock cluster of Contagious Ecthyma (Orf). Primary focus on caretaker biosafety and preventing transmission to human handlers.",
                List.of(
                        "Issue zoonotic biosafety notices to shepherd cooperatives, shearers, and abattoir workers regarding protective glove use.",
                        "Deploy field staff to assess small ruminant morbidity in affected grazing tracts.",
                        "Advise pastoralists to segregate affected kids/lambs from healthy flocks."
                ),
                List.of(
                        "Promote pasture management to avoid thorny grazing areas that cause oral micro-trauma facilitating viral penetration.",
                        "Organize awareness camps on hygienic small ruminant handling in nomadic belts."
                ),
                "Submit syndromic monitoring data to District Epidemiology Officer.",
                "Zoonotic surveillance: Ensure primary healthcare centers are alerted regarding human Orf cutaneous lesions.",
                List.of(icarOrfRef)
        ));

        // Officer - MR
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-ORF-OFFICER-MR", "ORF", "बोकड/करडू तोंडखुरी (Orf)",
                List.of("goat", "sheep"), "OFFICER", "mr",
                "ऑर्फ रोग: मानवी जैवसुरक्षा व मेंढपाळ पाळत नियोजन",
                "कळपातील तोंडखुरी आजाराच्या नियंत्रणासाठी आणि मेंढपाळ बांधवांमध्ये मानवी संसर्ग रोखण्यासाठी जिल्हास्तरीय नियोजन.",
                List.of(
                        "मेंढपाळ, लोकर कातरणारे व कत्तलखाना कामगारांसाठी हातमोजे वापराबाबत मार्गदर्शक सूचना जारी करा.",
                        "बाधित चराई पट्ट्यांमध्ये शेळ्या-मेंढ्यांच्या स्थितीची पाहणी करण्यासाठी क्षेत्रीय कर्मचारी नियुक्त करा.",
                        "बाधित करडांना निरोगी कळपापासून वेगळे ठेवण्याचे निर्देश द्या."
                ),
                List.of(
                        "तोंडाला जखमा करणारे काटेरी चराई क्षेत्र टाळण्याबाबत पशुपालकांना मार्गदर्शन करा.",
                        "फिरत्या मेंढपाळ वस्त्यांमध्ये स्वच्छता व सुरक्षित हाताळणीबाबत जनजागृती शिबिरे घ्या."
                ),
                "आरोग्य विभागाशी समन्वय साधून मानवी हातावरील संसर्गाबाबत प्राथमिक आरोग्य केंद्रांना सतर्क करा.",
                "Zoonotic surveillance: Ensure primary healthcare centers are alerted regarding human Orf cutaneous lesions.",
                List.of(icarOrfRef)
        ));

        // Officer - HI
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-ORF-OFFICER-HI", "ORF", "संक्रामक मुँहपका (Orf / Scabby Mouth)",
                List.of("goat", "sheep"), "OFFICER", "hi",
                "ऑर्फ रोग: जूनोटिक जैव-सुरक्षा एवं पशुपालक निगरानी",
                "भेड़-बकरियों में ऑर्फ के प्रसार की रोकथाम एवं पशुपालकों में जूनोटिक संक्रमण रोकने हेतु जिला दिशानिर्देश।",
                List.of(
                        "पशुपालकों, ऊन कतरने वालों एवं मांस कर्मियों को दस्ताने प्रयोग संबंधी जैव-सुरक्षा परामर्श जारी करें।",
                        "प्रभावित चरागाह क्षेत्रों में छोटे जुगाली करने वाले पशुओं का सर्वेक्षण कराएं।"
                ),
                List.of(
                        "कांटेदार झाड़ियों वाले क्षेत्रों में चराई रोकने की सलाह दें जिससे मुख पर घाव न बनें।",
                        "प्रवासी चरवाहों के मध्य सुरक्षित पशु प्रबंधन जागरूकता शिविर आयोजित करें।"
                ),
                "प्राथमिक स्वास्थ्य केंद्रों को मानव त्वचा पर ऑर्फ घावों की पहचान के प्रति सतर्क करें।",
                "Zoonotic surveillance: Ensure primary healthcare centers are alerted regarding human Orf cutaneous lesions.",
                List.of(icarOrfRef)
        ));
    }

    private void seedHsKnowledge(SourceReferenceDto dahdHsRef) {
        // Farmer - EN
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-HS-FARMER-EN", "HS", "Haemorrhagic Septicaemia (HS / Galghotu)",
                List.of("cow", "buffalo", "cattle"), "FARMER", "en",
                "EMERGENCY: Haemorrhagic Septicaemia (Galghotu) Immediate Response",
                "High fever, painful hot swelling under the throat/jaw spreading to brisket, and severe respiratory distress. LIFE-THREATENING EMERGENCY requiring immediate veterinary intervention.",
                List.of(
                        "CALL A VETERINARIAN IMMEDIATELY. This disease can cause death within 24 to 48 hours without prompt veterinary therapy.",
                        "Keep the animal strictly immobile, calm, and sheltered from rain and dampness.",
                        "Do not compress or incise the throat swelling.",
                        "Keep other animals away from common damp wallowing ponds and feed."
                ),
                List.of(
                        "Ensure annual pre-monsoon vaccination with alum-precipitated or oil-adjuvant HS vaccine.",
                        "Avoid grazing in low-lying waterlogged pastures during early monsoon.",
                        "In case of mortality, bury the carcass deeply (at least 6 feet) with quicklime to prevent soil contamination."
                ),
                "EMERGENCY: Immediate veterinary assistance is critical. Do not delay.",
                "Pasteurella multocida B:2 serotype. Collect blood smear for methylene blue / Leishman staining before antibiotic therapy.",
                List.of(dahdHsRef)
        ));

        // Farmer - MR
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-HS-FARMER-MR", "HS", "घटसर्प (HS / Galghotu)",
                List.of("cow", "buffalo", "cattle"), "FARMER", "mr",
                "तातडीची आणीबाणी: घटसर्प (HS) नियंत्रण व उपाय",
                "तीव्र ताप, गळ्याखाली गरम व वेदनारहित सूज, धाप लागणे व घरघर आवाज ही घटसर्पाची (HS) अत्यंत धोकादायक लक्षणे आहेत. ही वैद्यकीय आणीबाणी आहे!",
                List.of(
                        "पशुवैद्यकीय अधिकाऱ्यांना तात्काळ बोलवा. २४ ते ४८ तासांत उपचार न मिळाल्यास मृत्यूचा धोका असतो.",
                        "जनावराला शांत, कोरड्या जागी ठेवा; हालचाल थांबवा.",
                        "गळ्यावरील सुजेला दाबू नका किंवा कापू नका.",
                        "जनावराला साचलेल्या पाण्यात किंवा दलदलीत जाण्यापासून रोखा."
                ),
                List.of(
                        "पावसाळ्यापूर्वी दरवर्षी निरोगी जनावरांना घटसर्प प्रतिबंधक लस नक्की द्या.",
                        "गोठ्यातील पाणी साचू देऊ नका; कोरडे ठेवा.",
                        "मृत जनावराला ६ फूट खोल खड्ड्यात चुना टाकून पुरावे."
                ),
                "अति-तातडीची स्थिती: एका मिनिटाचाही विलंब न करता पशुवैद्यकीय डॉक्टरांशी संपर्क साधा.",
                "Peracute bacteremia. Direct microscopic examination of peripheral blood smears.",
                List.of(dahdHsRef)
        ));

        // Farmer - HI
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-HS-FARMER-HI", "HS", "गलघोंटू (HS / Haemorrhagic Septicaemia)",
                List.of("cow", "buffalo", "cattle"), "FARMER", "hi",
                "आपातकालीन स्थिति: गलघोंटू (HS) तत्काल किसान सहायता एवं सावधानियां",
                "तीव्र ज्वर, जबड़े व गले के नीचे गर्म व दर्दनाक सूजन जो सीने तक फैले, सांस लेने में घरघराहट। यह जानलेवा आपात स्थिति है जिसमें तुरंत डॉक्टर की आवश्यकता होती है।",
                List.of(
                        "तत्काल पशु चिकित्सक को बुलाएं। बिना समय पर उपचार के यह अत्यंत घातक सिद्ध हो सकता है।",
                        "पशु को शांत, सूखे व छायादार स्थान पर रखें; किसी भी प्रकार की हलचल से बचाएं।",
                        "गले की सूजन को दबाएं या चीरा न लगाएं।",
                        "अन्य स्वस्थ पशुओं को दलदल, गंदे तालाबों और संक्रमित चारे से दूर रखें।"
                ),
                List.of(
                        "मानसून पूर्व फिटकरी अवक्षेपित या तेल आधारित एचएस वैक्सीन से नियमित टीकाकरण कराएं।",
                        "शुरुआती बारिश में जलभराव वाले चरागाहों में पशुओं को चरने न दें।",
                        "मृत्यु की दशा में शव को चूने की परत के साथ कम से कम 6 फीट गहरे गड्ढे में दफनाएं।"
                ),
                "अति-आपातकाल: तुरंत नजदीकी पशु चिकित्सालय में संपर्क करें। तनिक भी विलंब न करें।",
                "Pasteurella multocida B:2 serotype. Collect blood smear for methylene blue / Leishman staining before antibiotic therapy.",
                List.of(dahdHsRef)
        ));

        // Vet - EN
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-HS-VET-EN", "HS", "Haemorrhagic Septicaemia (HS / Galghotu)",
                List.of("cow", "buffalo", "cattle"), "VET", "en",
                "HS Clinical Diagnosis & Peracute Emergency Management",
                "Peracute Pasteurella multocida bacteremia (predominantly serotype B:2). Characterized by edematous throat phlegmon, severe respiratory stertor, and endotoxemia.",
                List.of(
                        "Aseptically prepare peripheral blood smear (jugular or ear vein) prior to antimicrobial administration for Leishman or Giemsa staining (Gram-negative bipolar coccobacilli).",
                        "Initiate immediate parenteral bactericidal therapy (per registered veterinary antimicrobial protocol) in conjunction with anti-inflammatory support.",
                        "Supportive fluid therapy and respiratory relief; strictly avoid stressful handling or physical recumbency pressure on trachea.",
                        "Avoid open field necropsy if Anthrax cannot be rigorously excluded."
                ),
                List.of(
                        "Coordinate pre-monsoon prophylactic vaccination with alum-precipitated or oil-adjuvant HS vaccine.",
                        "Enforce strict herd quarantine and pasture drainage biosecurity."
                ),
                "Notify District Veterinary Officer immediately; submit blood smears to State Diagnostic Lab.",
                "Direct microscopic confirmation: Pasteurella multocida displays distinct bipolar staining with methylene blue or Giemsa.",
                List.of(dahdHsRef)
        ));

        // Vet - MR
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-HS-VET-MR", "HS", "घटसर्प (HS / Galghotu)",
                List.of("cow", "buffalo", "cattle"), "VET", "mr",
                "घटसर्प रोग: क्लिनिकल निदान व तातडीचे वैद्यकीय व्यवस्थापन",
                "पेस्ट्युरेला मल्टोसिडा (Pasteurella multocida) जिवाणूजन्य अति-तीव्र आजार. गळ्यावर गरम सूज, श्वसनमार्ग अवरोध व टॉक्सेमिया.",
                List.of(
                        "उपचारापूर्वी कानाच्या किंवा शिरेतील रक्ताचा स्मीअर तयार करून लायशमन/जिमसा स्टेनिंग करा (द्विध्रुवीय जिवाणू पडताळणी).",
                        "पशुवैद्यकीय मानकांनुसार त्वरित शिरेतून योग्य जिवाणूनाशक व वेदनाशामक/सूज कमी करणारे उपचार सुरू करा.",
                        "जनावराची हालचाल पूर्णपणे टाळा; श्वासनलिकेवर ताण येऊ देऊ नका.",
                        "अँथ्रॅक्सचा संशय पूर्ण दूर झाल्याशिवाय शेतात शवविच्छेदन करणे टाळा."
                ),
                List.of(
                        "पावसाळ्यापूर्वी तेल-आधारित किंवा तुरटी-अवक्षेपित घटसर्प लस देण्याची खात्री करा.",
                        "गोठ्यात व आजूबाजूला पाणी साचू न देणे व विलगीकरण पाळणे."
                ),
                "जिल्हा पशुवैद्यकीय अधिकाऱ्यांना तात्काळ अहवाल पाठवून प्रयोगशाळेत रक्त नमुने पाठवा.",
                "Direct microscopic confirmation: Pasteurella multocida displays distinct bipolar staining.",
                List.of(dahdHsRef)
        ));

        // Vet - HI
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-HS-VET-HI", "HS", "गलघोंटू (HS / Haemorrhagic Septicaemia)",
                List.of("cow", "buffalo", "cattle"), "VET", "hi",
                "गलघोंटू रोग: नैदानिक विभेदक निदान एवं आपातकालीन चिकित्सा",
                "पाश्चुरेला मल्टोसिडा जनित अति-तीव्र जीवाणु संक्रमण। गले व गलकंबल पर तीव्र सूजन, श्वासावरोध एवं एंडोटॉक्सीमिया।",
                List.of(
                        "चिकित्सा से पूर्व परिधीय रक्त स्मीयर बनाकर लीशमैन अथवा मिथाइलीन ब्लू से द्विध्रुवीय जीवाणु परीक्षण करें।",
                        "पंजीकृत पशु चिकित्सक द्वारा तत्काल शिरा मार्ग से जीवाणुरोधी एवं सूजनरोधी औषधियां दें।",
                        "पशु को तनावमुक्त रखें एवं श्वास नली पर दबाव न पड़ने दें।",
                        "एंथ्रेक्स की आशंका पूरी तरह खारिज होने तक खुले में शव-विच्छेदन कदापि न करें।"
                ),
                List.of(
                        "बरसात पूर्व फिटकरी आधारित अथवा तेल-इमल्शन एचएस वैक्सीन से टीकाकरण सुनिश्चित कराएं।",
                        "गोशाला में जलभराव न होने दें एवं संक्रमित पशु का कड़ा अलगाव रखें।"
                ),
                "जिला पशु चिकित्सा अधिकारी को तुरंत सूचित करें एवं रक्त स्मीयर राज्य प्रयोगशाला भेजें।",
                "Direct microscopic confirmation: Pasteurella multocida displays distinct bipolar staining.",
                List.of(dahdHsRef)
        ));

        // Officer - EN
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-HS-OFFICER-EN", "HS", "Haemorrhagic Septicaemia (HS / Galghotu)",
                List.of("cow", "buffalo", "cattle"), "OFFICER", "en",
                "HS Seasonal Flood-Prone Surveillance & Outbreak Containment",
                "High-risk epidemiological signal for Haemorrhagic Septicaemia in flood-affected or low-lying waterlogged tracts.",
                List.of(
                        "Deploy Rapid Response Veterinary Units with critical emergency medical supplies to affected river basins or canal commands.",
                        "Direct all taluka dispensaries to conduct active syndromic search and prioritize treatment of early-stage pyrexic cattle.",
                        "Enforce strict carcass biosafety: mandatory deep burial (at least 6 feet) with quicklime layers away from water sources."
                ),
                List.of(
                        "Audit taluka pre-monsoon vaccination coverage and initiate emergency ring vaccination in surrounding healthy herds.",
                        "Issue public awareness circulars prohibiting grazing on waterlogged pastures and communal waterholes."
                ),
                "Report daily morbidity and containment progress to State Animal Husbandry Commissionerate.",
                "High case-fatality potential requires aggressive early clinical intervention and safe carcass disposal.",
                List.of(dahdHsRef)
        ));

        // Officer - MR
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-HS-OFFICER-MR", "HS", "घटसर्प (HS / Galghotu)",
                List.of("cow", "buffalo", "cattle"), "OFFICER", "mr",
                "घटसर्प रोग: पूरप्रवण क्षेत्र पाळत व आपत्कालीन नियंत्रण नियोजन",
                "पावसाळी किंवा पूरप्रवण भागातील घटसर्प रोगाच्या नियंत्रणासाठी जिल्हास्तरीय आपत्कालीन कृती आराखडा.",
                List.of(
                        "आवश्यक औषधसाठ्यासह फिरते शीघ्र प्रतिसाद पथक तात्काळ पूरप्रवण नदीकाठच्या गावांमध्ये पाठवा.",
                        "तालुका पशुवैद्यकीय अधिकाऱ्यांना सुरुवातीच्या तापाच्या लक्षणांची दैनंदिन सक्रिय शोध मोहीम घेण्याचे आदेश द्या.",
                        "मृत जनावरांचे पाण्याच्या स्त्रोतांपासून लांब, ६ फूट खोल खड्ड्यात चुना टाकून सुरक्षित दफन करण्याचे निर्देश द्या."
                ),
                List.of(
                        "पावसाळ्यापूर्वी झालेल्या लसीकरणाचा आढावा घ्या व निरोगी जनावरांसाठी रिंग लसीकरण मोहीम राबवा.",
                        "दलदलीच्या व साचलेल्या पाण्याच्या ठिकाणी चराई टाळण्याबाबत गावांमध्ये दवंडी व जनजागृती करा."
                ),
                "दैनंदिन प्रादुर्भाव अहवाल राज्य पशुसंवर्धन आयुक्तालयास सादर करा.",
                "High case-fatality potential requires aggressive early clinical intervention and safe carcass disposal.",
                List.of(dahdHsRef)
        ));

        // Officer - HI
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-HS-OFFICER-HI", "HS", "गलघोंटू (HS / Haemorrhagic Septicaemia)",
                List.of("cow", "buffalo", "cattle"), "OFFICER", "hi",
                "गलघोंटू रोग: बाढ़-प्रवण क्षेत्र निगरानी एवं रोकथाम प्रबंधन",
                "जलभराव वाले व बाढ़-प्रवण क्षेत्रों में गलघोंटू के प्रकोप की रोकथाम हेतु जिला स्तरीय कार्ययोजना।",
                List.of(
                        "आपातकालीन औषधियों से युक्त त्वरित प्रतिक्रिया दल को संवेदनशील नदी तटीय गांवों में तुरंत भेजें।",
                        "तालुका पशु चिकित्सालयों को शुरुआती बुखार वाले पशुओं की सक्रिय खोज एवं उपचार के निर्देश दें।",
                        "मृत पशुओं का जल स्रोतों से दूर, 6 फीट गहरे गड्ढे में चूने के साथ सुरक्षित दफन सुनिश्चित कराएं।"
                ),
                List.of(
                        "प्री-मानसून टीकाकरण की समीक्षा कर आसपास के स्वस्थ पशुओं में आपात रिंग टीकाकरण कराएं।",
                        "जलभराव वाले चरागाहों में पशुओं को चराने से रोकने हेतु ग्राम पंचायतों को परामर्श जारी करें।"
                ),
                "दैनिक स्थिति रिपोर्ट राज्य पशुपालन मुख्यालय को नियमित प्रेषित करें।",
                "High case-fatality potential requires aggressive early clinical intervention and safe carcass disposal.",
                List.of(dahdHsRef)
        ));
    }

    private void seedBqKnowledge(SourceReferenceDto dahdBqRef) {
        // Farmer - EN
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-BQ-FARMER-EN", "BQ", "Black Quarter (BQ / Chauthia)",
                List.of("cow", "buffalo", "cattle"), "FARMER", "en",
                "EMERGENCY: Black Quarter (Chauthia) Farm Care",
                "Acute lameness, severe depression, high fever, and hot painful muscular swellings in thighs or shoulders that crackle under pressure. LIFE-THREATENING EMERGENCY.",
                List.of(
                        "CALL A REGISTERED VETERINARIAN IMMEDIATELY. Early veterinary antibiotic intervention is vital for survival.",
                        "DO NOT cut, open, or incise the swollen muscle (this releases resilient bacterial spores into soil for decades).",
                        "Keep the animal strictly quiet and comfortable on dry straw bedding.",
                        "Isolate the animal from healthy young cattle."
                ),
                List.of(
                        "Ensure annual vaccination of young stock (6 months to 2 years) with polyvalent or BQ vaccine.",
                        "Prevent grazing on fields where prior anthrax/BQ deaths occurred.",
                        "Bury any mortality deeply with quicklime; never skin the animal."
                ),
                "EMERGENCY: Immediate on-site veterinary attendance required.",
                "Clostridium chauvoei infection. Aspirate muscle fluid anaerobically; direct smear for Gram-positive bacilli with spores.",
                List.of(dahdBqRef)
        ));

        // Farmer - MR
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-BQ-FARMER-MR", "BQ", "एकटांग्या (BQ / फऱ्या)",
                List.of("cow", "buffalo", "cattle"), "FARMER", "mr",
                "तातडीची आणीबाणी: एकटांग्या / फऱ्या (BQ) उपाय",
                "अचानक एका पायाने लंगडणे, तीव्र ताप, मांडीवर किंवा खांद्यावर आलेली सूज ज्यावर हात दाबल्यास कुरकूर आवाज (क्रेपिटेशन) येणे ही एकटांग्याची (BQ) लक्षणे आहेत.",
                List.of(
                        "त्वरित पशुवैद्यकीय डॉक्टरांना पाचारण करा. त्वरित उपचारानेच जनावराचा जीव वाचू शकतो.",
                        "मांडीवरील सुजेवर चीर मारू नका किंवा कापू नका (यामुळे जमिनीत जंतूचे बीजाणू पसरतात).",
                        "जनावराला कोरड्या गवतावर शांत बसवा, हालचाल करू देऊ नका.",
                        "इतर तरुण जनावरांना या जागेपासून लांब ठेवा."
                ),
                List.of(
                        "६ महिने ते २ वर्षे वयाच्या जनावरांना दरवर्षी पावसाळ्यापूर्वी एकटांग्याची लस द्या.",
                        "जनावराचा मृत्यू झाल्यास कातडी न काढता खोल खड्ड्यात चुना टाकून सुरक्षित पुरावे."
                ),
                "अति-तातडीची स्थिती: तात्काळ पशुवैद्यकीय दवाखान्यात संपर्क साधा.",
                "Anaerobic clostridial myonecrosis. Proper biosafety disposal required.",
                List.of(dahdBqRef)
        ));

        // Farmer - HI
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-BQ-FARMER-HI", "BQ", "जहरबाद / लंगड़ा बुखार (BQ / Black Quarter)",
                List.of("cow", "buffalo", "cattle"), "FARMER", "hi",
                "आपातकालीन स्थिति: जहरबाद / लंगड़ा बुखार (BQ) किसान देखभाल",
                "अचानक तेज लंगड़ापन, उच्च ज्वर, जांघ या कंधे की मांसपेशियों में गर्म दर्दनाक सूजन जिसे दबाने पर कुरकुर (क्रेपिटेशन) की आवाज आए। यह अत्यंत गंभीर आपात स्थिति है।",
                List.of(
                        "तत्काल पंजीकृत पशु चिकित्सक को बुलाएं। त्वरित एंटीबायोटिक चिकित्सा से ही पशु की जान बच सकती है।",
                        "सूजन वाले स्थान पर चीरा न लगाएं और न ही फोड़ें (इससे मिट्टी में जीवाणु बीजाणु दशकों तक जीवित रहते हैं)।",
                        "पशु को सूखे बिछावन पर बिना हिलाए-डुलाए शांत रखें।",
                        "बीमार पशु को स्वस्थ युवा पशुओं (बछड़ों/बछियों) से तुरंत अलग रखें।"
                ),
                List.of(
                        "6 माह से 2 वर्ष तक के युवा पशुओं का हर वर्ष मानसून पूर्व बीक्यू का टीका लगवाएं।",
                        "पुराने जहरबाद प्रभावित क्षेत्रों में पशुओं को चरने से रोकें।",
                        "मृत पशु की खाल कदापि न उतारें; चूने की मोटी परत के साथ गहरे गड्ढे में दफनाएं।"
                ),
                "अति-आपातकाल: तुरंत पशु चिकित्सालय से संपर्क करें। मौके पर चिकित्सक की उपस्थिति अनिवार्य है।",
                "Clostridium chauvoei infection. Aspirate muscle fluid anaerobically; direct smear for Gram-positive bacilli with spores.",
                List.of(dahdBqRef)
        ));

        // Vet - EN
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-BQ-VET-EN", "BQ", "Black Quarter (BQ / Chauthia)",
                List.of("cow", "buffalo", "cattle"), "VET", "en",
                "BQ Clinical Differential & Clostridial Myonecrosis Protocol",
                "Acute anaerobic infectious myonecrosis caused by Clostridium chauvoei, principally targeting young, well-thriven cattle (6 months to 2 years). Crepitant subcutaneous emphysema.",
                List.of(
                        "Perform careful muscular palpation of gluteal and shoulder masses to identify subcutaneous crepitation and dry necrosis.",
                        "Aseptically aspirate serosanguinous, rancid-smelling fluid from active margin of muscle lesion for Gram staining (Gram-positive pleomorphic rods with subterminal spores).",
                        "Administer immediate high-dose parenteral bactericidal therapy (crystalline penicillin or approved clostridial protocol per clinical discretion) in earliest clinical stage.",
                        "Infiltrate peripheral lesion margins with supportive parenteral therapy if indicated."
                ),
                List.of(
                        "Audit annual pre-monsoon polyvalent clostridial or BQ vaccination in susceptible young stock.",
                        "Prohibit post-mortem flaying or open carcass incision in field pastures to avoid soil spore contamination."
                ),
                "Notify District Veterinary Officer and alert neighboring herds in common grazing basin.",
                "Differential: Malignant Edema (Cl. septicum), Anthrax, Lightning strike, Acute trauma. Strictly prohibit carcass opening.",
                List.of(dahdBqRef)
        ));

        // Vet - MR
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-BQ-VET-MR", "BQ", "एकटांग्या (BQ / फऱ्या)",
                List.of("cow", "buffalo", "cattle"), "VET", "mr",
                "एकटांग्या रोग: क्लिनिकल निदान व क्लॉस्ट्रिडियल उपचार",
                "क्लॉस्ट्रिडियम शोवेई (Clostridium chauvoei) जिवाणूजन्य अति-तीव्र स्नायूदाह. ६ महिने ते २ वर्षे वयाच्या धष्टपुष्ट जनावरांमध्ये मांडीवर सूज व हवेचा कुरकूर आवाज (क्रेपिटेशन).",
                List.of(
                        "मांडी व खांद्याच्या स्नायूंची तपासणी करून सूज व हवेचा आवाज (क्रेपिटेशन) तपासा.",
                        "जंतुविरहित पद्धतीने स्नायूतील स्रावाचा नमुना घेऊन ग्रॅम स्टेनिंग करा (ग्रॅम-पॉझिटिव्ह बीजाणूयुक्त जिवाणू).",
                        "प्राथमिक अवस्थेत तात्काळ उच्च क्षमतेचे योग्य जिवाणूनाशक औषधोपचार शिरेतून सुरू करा.",
                        "शेतजमिनीत किंवा गोठ्यात जनावराचे शवविच्छेदन करण्यास किंवा कातडी काढण्यास पूर्णपणे मनाई करा."
                ),
                List.of(
                        "६ महिने ते २ वर्षे वयाच्या जनावरांना दरवर्षी पावसाळ्यापूर्वी एकटांग्याची लस देण्याची खात्री करा.",
                        "मागील प्रादुर्भावाच्या जुन्या चराई क्षेत्रावर बंदी घाला."
                ),
                "जिल्हा रोग नियंत्रण कक्षास त्वरित कळवा आणि नजीकच्या गोठ्यांचे सर्वेक्षण करा.",
                "Differential: Malignant Edema (Cl. septicum), Anthrax, Lightning strike. Strictly prohibit carcass opening.",
                List.of(dahdBqRef)
        ));

        // Vet - HI
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-BQ-VET-HI", "BQ", "जहरबाद / लंगड़ा बुखार (BQ / Black Quarter)",
                List.of("cow", "buffalo", "cattle"), "VET", "hi",
                "जहरबाद (BQ): नैदानिक विभेदक निदान एवं क्लॉस्ट्रिडियल प्रबंधन",
                "क्लॉस्ट्रिडियम चौवोई जनित तीव्र अनॉक्सी मायोसाइटिस। 6 माह से 2 वर्ष के पुष्ट गोवंश में जांघ की मांसपेशियों में गैसयुक्त सूजन व क्रेपिटेशन।",
                List.of(
                        "जांघ अथवा पुट्ठे की मांसपेशियों में गैसयुक्त सूजन एवं क्रेपिटेशन की सावधानीपूर्वक जांच करें।",
                        "घाव के सक्रिय भाग से एस्पिरेट लेकर ग्राम स्टेनिंग परीक्षण कराएं (ग्राम-पॉजिटिव बीजाणुयुक्त जीवाणु)।",
                        "प्रारंभिक अवस्था में पशु चिकित्सक द्वारा तत्काल उच्च क्षमता की जीवाणुरोधी शिरा चिकित्सा प्रारंभ की जाए।",
                        "चरागाहों में बीजाणु फैलने से रोकने हेतु शव की खाल उतारने पर पूर्ण प्रतिबंध लगाएं।"
                ),
                List.of(
                        "6 माह से 2 वर्ष के बछड़ों-बछियों में मानसून पूर्व बीक्यू टीकाकरण की स्थिति सुनिश्चित करें।",
                        "संक्रमित चरागाह क्षेत्रों में पशुओं को चराने पर रोक लगाएं।"
                ),
                "जिला पशु चिकित्सा अधिकारी को सूचित कर समीपवर्ती पशुपालकों को सचेत करें।",
                "Differential: Malignant Edema (Cl. septicum), Anthrax, Lightning strike. Strictly prohibit carcass opening.",
                List.of(dahdBqRef)
        ));

        // Officer - EN
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-BQ-OFFICER-EN", "BQ", "Black Quarter (BQ / Chauthia)",
                List.of("cow", "buffalo", "cattle"), "OFFICER", "en",
                "BQ Endemic Tract Surveillance & Carcass Biosafety Enforcement",
                "Epidemiological alert for Black Quarter (Clostridium chauvoei). Focus on clostridial endemic pasture restrictions and carcass biosafety.",
                List.of(
                        "Direct village veterinary officers to map and inspect livestock in historical clostridial burial grounds and low-lying pastures.",
                        "Issue mandatory carcass disposal order: deep burial (minimum 6 feet) with quicklime layers; prohibit open field flaying or skinning under penal biosafety norms.",
                        "Alert dairy farmers with young stock (6 to 24 months) regarding syndromic crepitant lameness signs."
                ),
                List.of(
                        "Audit village-level young stock BQ vaccination coverage and dispatch emergency vaccine reserves for unvaccinated cohorts.",
                        "Coordinate pasture fencing or grazing diversions away from confirmed historical anthrax/BQ disposal tracts."
                ),
                "Submit weekly clostridial surveillance log to State Animal Husbandry Directorate.",
                "Spore persistence in soil can span decades; strict burial enforcement is critical to break transmission.",
                List.of(dahdBqRef)
        ));

        // Officer - MR
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-BQ-OFFICER-MR", "BQ", "एकटांग्या (BQ / फऱ्या)",
                List.of("cow", "buffalo", "cattle"), "OFFICER", "mr",
                "एकटांग्या रोग: चराई नियंत्रण व सुरक्षित शव विल्हेवाट नियोजन",
                "जिल्ह्यातील एकटांग्या रोगाच्या प्रादुर्भावाची रोकथाम, चराई निर्बंध व सुरक्षित मृतदेह विल्हेवाट कार्ययोजना.",
                List.of(
                        "जुन्या प्रादुर्भावग्रस्त चराई पट्ट्यांची पाहणी करून तरुण जनावरांचे सक्रिय सर्वेक्षण करा.",
                        "कातडी न काढता पाण्याच्या स्रोतांपासून लांब ६ फूट खोल खड्ड्यात चुना टाकून मृत जनावरांचे सुरक्षित दफन करण्याचे सक्त आदेश द्या.",
                        "६ ते २४ महिने वयाच्या जनावरांच्या मालकांना लंगडणे व सुजेच्या लक्षणांबाबत सतर्क करा."
                ),
                List.of(
                        "तरुण जनावरांच्या एकटांग्या लसीकरणाचा आढावा घ्या आणि उर्वरित जनावरांसाठी तातडीने लस पुरवठा करा.",
                        "जंतुयुक्त जुन्या चराई क्षेत्रावर जनावरांना जाण्यापासून रोखण्यासाठी गावांना मार्गदर्शन करा."
                ),
                "साप्ताहिक प्रादुर्भाव नियंत्रण अहवाल राज्य पशुसंवर्धन आयुक्तालयास सादर करा.",
                "Spore persistence in soil can span decades; strict burial enforcement is critical to break transmission.",
                List.of(dahdBqRef)
        ));

        // Officer - HI
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-BQ-OFFICER-HI", "BQ", "जहरबाद / लंगड़ा बुखार (BQ / Black Quarter)",
                List.of("cow", "buffalo", "cattle"), "OFFICER", "hi",
                "जहरबाद (BQ): स्थानिक चरागाह निगरानी एवं सुरक्षित शव निस्तारण",
                "जिले में जहरबाद के प्रसार पर अंकुश लगाने हेतु स्थानिक चरागाह नियंत्रण एवं शव निस्तारण दिशा-निर्देश।",
                List.of(
                        "क्षेत्रीय पशु चिकित्सा अधिकारियों को पुराने संक्रमण वाले चरागाहों में पशुओं की सघन जांच के निर्देश दें।",
                        "शव की खाल उतारने पर पूर्ण रोक लगाते हुए चूने के साथ कम से कम 6 फीट गहरे गड्ढे में दफनाने का आदेश जारी करें।",
                        "युवा गोवंश (6 से 24 माह) के पशुपालकों को लंगड़ेपन एवं सूजन के लक्षणों के प्रति सचेत करें।"
                ),
                List.of(
                        "युवा पशुओं के बीक्यू टीकाकरण कवरेज का ऑडिट करें एवं शेष पशुओं हेतु तत्काल वैक्सीन उपलब्ध कराएं।",
                        "संक्रमित चरागाह भूमि पर पशुओं के प्रवेश को रोकने हेतु ग्राम पंचायतों को निर्देश दें।"
                ),
                "साप्ताहिक निगरानी रिपोर्ट राज्य पशुपालन मुख्यालय को नियमित प्रेषित करें।",
                "Spore persistence in soil can span decades; strict burial enforcement is critical to break transmission.",
                List.of(dahdBqRef)
        ));
    }

    private void seedBiosecurityKnowledge(SourceReferenceDto biosecurityRef) {
        // Farmer - EN
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-BIO-FARMER-EN", "GENERAL_BIOSECURITY", "General Farm Biosecurity & Monsoon Care",
                List.of("cow", "buffalo", "sheep", "goat", "cattle"), "FARMER", "en",
                "Farm Hygiene & Seasonal Preventive Biosecurity",
                "Standard preventive care guidelines to safeguard livestock against seasonal bacterial and viral infections.",
                List.of(
                        "Keep shed floors clean, well-drained, and dry; remove dung and wet bedding twice daily.",
                        "Provide clean, uncontaminated drinking water from elevated troughs.",
                        "Inspect hooves and skin daily for early signs of inflammation or lesions.",
                        "Quarantine newly purchased livestock for at least 14 days before introducing to herd."
                ),
                List.of(
                        "Sprinkle dry slaked lime on walkways and barn entrances twice weekly.",
                        "Maintain fly and mosquito control using insect nets, sticky traps, and regular manure disposal.",
                        "Adhere to the local veterinary department's scheduled annual vaccination calendar."
                ),
                "Consult your local village veterinary clinic if any unusual drop in milk production, feed intake, or temperature occurs.",
                "Good farm management practices per DAHD standards.",
                List.of(biosecurityRef)
        ));

        // Farmer - MR
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-BIO-FARMER-MR", "GENERAL_BIOSECURITY", "गोठा स्वच्छता व पावसाळी खबरदारी",
                List.of("cow", "buffalo", "sheep", "goat", "cattle"), "FARMER", "mr",
                "गोठा स्वच्छता व जैवसुरक्षा मार्गदर्शन",
                "पावसाळ्यातील संसर्ग आणि आजारांपासून जनावरांचे संरक्षण करण्यासाठी प्रमाणित जैवसुरक्षा पद्धती.",
                List.of(
                        "गोठा नेहमी कोरडा व स्वच्छ ठेवा; शेण व ओला चारा दिवसातून दोनदा बाहेर काढा.",
                        "जनावरांना नेहमी स्वच्छ व निर्जंतुक पिण्याचे पाणी द्या.",
                        "जनावरांच्या खुरांची व त्वचेची दररोज पाहणी करा.",
                        "बाहेरून विकत आणलेली नवीन जनावरे किमान १४ दिवस मुख्य गोठ्यापासून वेगळी ठेवा."
                ),
                List.of(
                        "गोठ्यात आठवड्यातून दोनदा कोरड्या चुन्याची पावडर शिंपडा.",
                        "माशा, डास आणि गोचीड नियंत्रणासाठी स्वच्छता ठेवा व गोमूत्र-कडुनिंब अर्काचा वापर करा.",
                        "शासकीय लसीकरण वेळापत्रकानुसार वेळच्या वेळी सर्व लसी टोचून घ्या."
                ),
                "दूध कमी झाल्यास किंवा खाणे बंद केल्यास तात्काळ स्थानिक पशुवैद्यकाशी संपर्क साधा.",
                "Standard DAHD biosecurity practices.",
                List.of(biosecurityRef)
        ));

        // Farmer - HI
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-BIO-FARMER-HI", "GENERAL_BIOSECURITY", "पशुशाला स्वच्छता एवं मौसमी जैव-सुरक्षा",
                List.of("cow", "buffalo", "sheep", "goat", "cattle"), "FARMER", "hi",
                "पशुशाला स्वच्छता एवं मानसून पूर्व सुरक्षा दिशानिर्देश",
                "मौसमी संक्रमणों एवं जीवाणु-विषाणु जनित रोगों से पशुओं के बचाव हेतु प्रमाणित जैव-सुरक्षा मानक।",
                List.of(
                        "बाड़े का फर्श हमेशा सूखा व साफ रखें; दिन में कम से कम दो बार गोबर एवं गीला बिछावन बाहर निकालें।",
                        "ऊंचे स्थानों पर बनी हौदियों से पशुओं को हमेशा ताजा, स्वच्छ एवं कीटाणुरहित पीने का पानी दें।",
                        "खुरों, आंखों एवं त्वचा की दैनिक जांच करें ताकि किसी भी संक्रमण का शुरुआत में ही पता चल सके।",
                        "बाजार से खरीदे गए नए पशुओं को मुख्य झुंड में शामिल करने से पूर्व कम से कम 14 दिन अलग रखें।"
                ),
                List.of(
                        "बाड़े के रास्तों एवं प्रवेश द्वारों पर सप्ताह में दो बार बुझे हुए सूखे चूने का छिड़काव करें।",
                        "मक्खी-मच्छर नियंत्रण हेतु जालीदार बाड़े, चिपचिपे ट्रैप तथा नियमित गोबर निस्तारण की व्यवस्था करें।",
                        "पशुपालन विभाग के निर्धारित वार्षिक टीकाकरण कैलेंडर का कड़ाई से पालन करें।"
                ),
                "दूध उत्पादन में अचानक गिरावट, चारा न खाना या असामान्य सुस्ती दिखने पर तुरंत पशु चिकित्सक से संपर्क करें।",
                "Good farm management practices per DAHD standards.",
                List.of(biosecurityRef)
        ));

        // Vet - EN
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-BIO-VET-EN", "GENERAL_BIOSECURITY", "General Farm Biosecurity & Preventive Audit",
                List.of("cow", "buffalo", "sheep", "goat", "cattle"), "VET", "en",
                "Veterinary Clinical Biosecurity & Herd Health Standards",
                "Clinical biosecurity evaluation protocol per DAHD National Farm Standards to mitigate horizontal transmission of infectious pathogens.",
                List.of(
                        "Audit herd physical environment: stall ventilation, animal density, drainage gradient, and manure separation.",
                        "Verify farm entrance disinfection protocols (4% sodium carbonate footbath and lime barrier).",
                        "Evaluate quarantine isolation facilities for incoming replacement livestock (mandatory 14-21 day observational period).",
                        "Review herd deworming schedule and strategic pre-monsoon prophylactic immunizations."
                ),
                List.of(
                        "Direct scheduled shed desensitization and disinfection using lime wash (calcium hydroxide) and approved virucidal sprays.",
                        "Implement vector eradication strategies (larvicidal manure treatment and adult mosquito traps)."
                ),
                "Report persistent multi-animal syndromic drops in herd productivity to District Animal Husbandry Office.",
                "DAHD standard biosecurity checklist: assess traffic flow, feed storage hygiene, and potable water potability testing.",
                List.of(biosecurityRef)
        ));

        // Vet - MR
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-BIO-VET-MR", "GENERAL_BIOSECURITY", "गोठा जैवसुरक्षा व प्रतिबंधात्मक तपासणी",
                List.of("cow", "buffalo", "sheep", "goat", "cattle"), "VET", "mr",
                "पशुवैद्यकीय क्लिनिकल जैवसुरक्षा व कळप आरोग्य मानके",
                "संसर्गजन्य रोगांचा फैलाव रोखण्यासाठी राष्ट्रीय कृषी व पशुसंवर्धन मानकांनुसार क्लिनिकल जैवसुरक्षा मूल्यांकन व तपासणी.",
                List.of(
                        "गोठ्यातील हवा खेळती राहणे, जनावरांची घनता, पाण्याचा निचरा व शेण साठवण पद्धतीची पाहणी करा.",
                        "प्रवेशद्वारावरील जंतुनाशक पायधुणी (४% सोडियम कार्बोनेट किंवा चुना) पद्धती तपासा.",
                        "नवीन जनावरांसाठी विलगीकरण कक्षाची (१४ ते २१ दिवस विलगीकरण) प्रत्यक्ष पाहणी करा.",
                        "कळपातील नियमित जंतनिर्मूलन व पावसाळापूर्व लसीकरण नोंदींचे मूल्यमापन करा."
                ),
                List.of(
                        "गोठ्याच्या भिंती व जमिनीवर नियमित चुन्याची सफेदी व जंतुनाशक फवारणीचे निर्देश द्या.",
                        "कीटक व डास नियंत्रणासाठी शेणाची योग्य विल्हेवाट व जैविक सापळे वापरण्याचा सल्ला द्या."
                ),
                "कळपात अचानक उत्पादकता घटल्यास किंवा अज्ञात आजाराची लक्षणे दिसल्यास जिल्हा पशुवैद्यकीय अधिकाऱ्यांशी संपर्क साधा.",
                "DAHD standard biosecurity checklist compliance.",
                List.of(biosecurityRef)
        ));

        // Vet - HI
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-BIO-VET-HI", "GENERAL_BIOSECURITY", "पशुशाला स्वच्छता एवं निवारक मूल्यांकन",
                List.of("cow", "buffalo", "sheep", "goat", "cattle"), "VET", "hi",
                "पशु चिकित्सा क्लिनिकल जैव-सुरक्षा एवं झुंड स्वास्थ्य मानक",
                "संक्रामक रोगों के संचरण को रोकने हेतु डीएएचडी राष्ट्रीय मानकों के अनुसार पशुशाला जैव-सुरक्षा मूल्यांकन।",
                List.of(
                        "पशुशाला में वायु संचार, पशु घनत्व, जल निकासी एवं गोबर प्रबंधन का निरीक्षण करें।",
                        "मुख्य द्वार पर रोगाणुनाशी फुटबाथ (4% सोडियम कार्बोनेट अथवा चूना) की कार्यप्रणाली जांचें।",
                        "बाहर से लाए गए नए पशुओं हेतु संगरोध (14 से 21 दिन क्वारंटाइन) व्यवस्था की समीक्षा करें।",
                        "नियमित कृमिनाशन एवं मानसून-पूर्व टीकाकरण अभिलेखों का सत्यापन करें।"
                ),
                List.of(
                        "गोशाला की दीवारों एवं फर्श पर बुझे चूने की पुताई तथा अनुमोदित रोगाणुनाशकों के छिड़काव का निर्देश दें।",
                        "मक्खी-मच्छर नियंत्रण हेतु जैविक ट्रैप एवं अपशिष्ट निस्तारण की वैज्ञानिक पद्धति लागू कराएं।"
                ),
                "झुंड में असामान्य रुग्णता या उत्पादकता ह्रास दिखने पर जिला पशु रोग सेल को अवगत कराएं।",
                "DAHD standard biosecurity checklist compliance.",
                List.of(biosecurityRef)
        ));

        // Officer - EN
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-BIO-OFFICER-EN", "GENERAL_BIOSECURITY", "General Farm Biosecurity & Monsoon Care",
                List.of("cow", "buffalo", "sheep", "goat", "cattle"), "OFFICER", "en",
                "District Livestock Biosecurity & Agro-Climatic Readiness",
                "District-wide biosecurity enforcement and seasonal disease prevention circular under Department of Animal Husbandry guidelines.",
                List.of(
                        "Issue seasonal agro-climatic biosecurity guidelines to all gram panchayats, milk federations, and livestock markets.",
                        "Direct taluka veterinary teams to audit biosecurity standards across intensive commercial dairy and smallholder clusters.",
                        "Monitor village community cattle shed hygiene and vector fogging readiness with rural local bodies."
                ),
                List.of(
                        "Coordinate mass awareness campaigns on farm sanitation, lime washing, and clean drinking water protocols.",
                        "Audit cold-chain readiness and veterinary supply inventories for seasonal disease countermeasures."
                ),
                "Submit quarterly livestock health and biosecurity readiness reports to State Directorate.",
                "Population-level biosecurity policy implementation under DAHD guidelines.",
                List.of(biosecurityRef)
        ));

        // Officer - MR
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-BIO-OFFICER-MR", "GENERAL_BIOSECURITY", "गोठा स्वच्छता व पावसाळी खबरदारी",
                List.of("cow", "buffalo", "sheep", "goat", "cattle"), "OFFICER", "mr",
                "जिल्हा पशुधन जैवसुरक्षा व हंगामी प्रतिबंधात्मक नियोजन",
                "हंगामी रोगांच्या प्रतिबंधासाठी जिल्हास्तरीय जैवसुरक्षा अंमलबजावणी व दुग्ध उत्पादक संस्थांसाठी मार्गदर्शक सूचना.",
                List.of(
                        "सर्व ग्रामपंचायती, दुग्ध सहकारी संस्था व आठवडे बाजारांना हंगामी जैवसुरक्षा परिपत्रके जारी करा.",
                        "तालुका पशुवैद्यकीय पथकांद्वारे व्यावसायिक गोठे व शेतकरी क्लस्टरमधील जैवसुरक्षा तपासणी मोहीम राबवा.",
                        "स्थानिक स्वराज्य संस्थांच्या सहकार्याने सामुदायिक जनावरांच्या गोठ्यांमध्ये धुरळणी व स्वच्छता समन्वय साधा."
                ),
                List.of(
                        "गोठा स्वच्छता, चुन्याचा वापर व स्वच्छ पाणी पुरवठ्याबाबत व्यापक शेतकरी जनजागृती मोहीम राबवा.",
                        "हंगामी रोगप्रतिबंधक औषधे व लस साठ्याच्या शीतसाखळी सज्जतेचा नियमित आढावा घ्या."
                ),
                "त्रैमासिक पशुधन आरोग्य व सज्जता अहवाल राज्य पशुसंवर्धन आयुक्तालयास सादर करा.",
                "Population-level biosecurity policy implementation under DAHD guidelines.",
                List.of(biosecurityRef)
        ));

        // Officer - HI
        knowledgeRepository.add(new KnowledgeChunk(
                "CHUNK-BIO-OFFICER-HI", "GENERAL_BIOSECURITY", "पशुशाला स्वच्छता एवं मौसमी जैव-सुरक्षा",
                List.of("cow", "buffalo", "sheep", "goat", "cattle"), "OFFICER", "hi",
                "जिला पशुधन जैव-सुरक्षा एवं मौसमी पूर्व-तैयारी योजना",
                "मौसमी रोगों के नियंत्रण हेतु जिला स्तरीय व्यापक जैव-सुरक्षा क्रियान्वयन एवं जागरूकता कार्ययोजना।",
                List.of(
                        "ग्राम पंचायतों, दुग्ध उत्पादक समितियों एवं पशु हाटों को मौसमी जैव-सुरक्षा दिशा-निर्देश जारी करें।",
                        "तालुका चिकित्सा दलों द्वारा सघन डेयरी क्षेत्रों में जैव-सुरक्षा मानकों का ऑडिट सुनिश्चित कराएं।",
                        "ग्रामीण स्थानीय निकायों के सहयोग से पशु बाड़ों में फॉगिंग एवं स्वच्छता अभियानों की निगरानी करें।"
                ),
                List.of(
                        "प्रक्षेत्र स्वच्छता, चूने का छिड़काव एवं स्वच्छ पेयजल हेतु व्यापक जागरूकता अभियान चलाएं।",
                        "मौसमी रोगों के विरुद्ध आवश्यक दवाओं एवं वैक्सीन की उपलब्धता तथा कोल्ड-चेन का निरंतर सत्यापन करें।"
                ),
                "त्रैमासिक पशुधन स्वास्थ्य एवं जैव-सुरक्षा रिपोर्ट राज्य पशुपालन निदेशालय को प्रेषित करें।",
                "Population-level biosecurity policy implementation under DAHD guidelines.",
                List.of(biosecurityRef)
        ));
    }
}
