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

            boolean conditionMatch = matchesCondition(chunk.getConditionKey(), suspected, desc, symptoms);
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
                .filter(c -> c.getConditionKey().equalsIgnoreCase(key) || c.getConditionName().toUpperCase(Locale.ROOT).contains(key))
                .filter(c -> c.getTargetRole().equalsIgnoreCase("ALL") || c.getTargetRole().equalsIgnoreCase(targetRole))
                .findFirst();
    }

    @Override
    public KnowledgeChunk getSafeFallback(String role, String language) {
        String lang = normalizeLanguage(language);
        SourceReferenceDto ref = new SourceReferenceDto(
                "Clinical Veterinary Consultation Standard Protocol",
                "Department of Animal Husbandry and Dairying (DAHD)",
                "Standard Operating Procedure for Syndromic Field Evaluation",
                "https://dahd.nic.in",
                "OFFICIAL_PROTOCOL"
        );

        if ("mr".equalsIgnoreCase(lang)) {
            return new KnowledgeChunk(
                    "CHUNK-FALLBACK-MR", "UNKNOWN", "अनिर्दिष्ट स्थिती",
                    List.of("all"), role != null ? role : "FARMER", "mr",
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
                    List.of("all"), role != null ? role : "FARMER", "hi",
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
                    List.of("all"), role != null ? role : "FARMER", "en",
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

    private boolean matchesCondition(String conditionKey, String suspected, String desc, List<String> symptoms) {
        String combined = (suspected + " " + desc + " " + String.join(" ", symptoms)).toLowerCase(Locale.ROOT);
        switch (conditionKey) {
            case "FMD":
                return combined.contains("fmd") || combined.contains("foot and mouth") || combined.contains("खुरकूत") || combined.contains("खुरपका") ||
                        (combined.contains("mouth") && (combined.contains("blister") || combined.contains("saliv") || combined.contains("drool") || combined.contains("lame")));
            case "LSD":
                return combined.contains("lsd") || combined.contains("lumpy") || combined.contains("लंपी") ||
                        (combined.contains("nodule") || combined.contains("skin lump") || (combined.contains("skin") && combined.contains("fever")));
            case "PPR":
                return combined.contains("ppr") || combined.contains("goat plague") || combined.contains("पेस्ट") ||
                        (combined.contains("goat") && combined.contains("diarrhea") && combined.contains("mouth"));
            case "ORF":
                return combined.contains("orf") || combined.contains("scabby") || combined.contains("ecthyma") || combined.contains("बोकड") ||
                        (combined.contains("scab") && combined.contains("lip"));
            case "HS":
                return combined.contains("hs") || combined.contains("haemorrhagic") || combined.contains("galghotu") || combined.contains("घटसर्प") ||
                        (combined.contains("throat") && combined.contains("swelling") && combined.contains("breath"));
            case "BQ":
                return combined.contains("bq") || combined.contains("black quarter") || combined.contains("blackleg") || combined.contains("एकटांग्या") ||
                        (combined.contains("crackling") || (combined.contains("thigh") && combined.contains("swelling")));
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

        // ==========================================
        // 1. FOOT AND MOUTH DISEASE (FMD)
        // ==========================================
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
                        "तोंडातील फोड १% पोटॅशियम परमँगनेट (लाल औषध) किंवा २% खायच्या सोड्याच्या पाण्याने हलक्या हाताने स्वच्छ करा.",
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

        // Vet - EN (FMD)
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

        // Officer - EN (FMD)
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

        // ==========================================
        // 2. LUMPY SKIN DISEASE (LSD)
        // ==========================================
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

        // Farmer - MR (LSD)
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

        // Vet - EN (LSD)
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

        // Officer - EN (LSD)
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

        // ==========================================
        // 3. PESTE DES PETITS RUMINANTS (PPR)
        // ==========================================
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

        // Farmer - MR (PPR)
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

        // ==========================================
        // 4. CONTAGIOUS ECTHYMA (ORF / SCABBY MOUTH)
        // ==========================================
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

        // Farmer - MR (ORF)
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

        // ==========================================
        // 5. HAEMORRHAGIC SEPTICAEMIA (HS)
        // ==========================================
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

        // Farmer - MR (HS)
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

        // ==========================================
        // 6. BLACK QUARTER (BQ)
        // ==========================================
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

        // Farmer - MR (BQ)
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

        // ==========================================
        // 7. GENERAL BIOSECURITY & MONSOON CARE
        // ==========================================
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
    }
}
