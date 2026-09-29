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
        return "pashupulse-rag-v1.1";
    }

    @Override
    public GeneratedAdvisoryDto generateFarmerAdvisory(AdvisoryContext context, List<KnowledgeChunk> evidence) {
        GeneratedAdvisoryDto dto = new GeneratedAdvisoryDto();
        dto.setId("RAG-ADV-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase(Locale.ROOT));
        dto.setCaseId(context.getCaseId());
        dto.setDistrict(context.getDistrict());
        dto.setRole("FARMER");
        String lang = context.getLanguage() != null ? context.getLanguage().trim().toLowerCase(Locale.ROOT) : "en";
        dto.setLanguage(lang);
        dto.setGenerationMode("RAG_GROUNDED");
        dto.setProvider(getProviderName());
        dto.setModelVersion(getModelVersion());
        dto.setEvidenceCount(evidence != null ? evidence.size() : 0);
        dto.setRiskLevel(context.getTriagePriority() != null && context.getTriagePriority().equalsIgnoreCase("critical") ? "CRITICAL" : "HIGH");

        List<SourceReferenceDto> sources = new ArrayList<>();
        List<String> immediateActions = new ArrayList<>();
        List<String> preventionActions = new ArrayList<>();

        boolean isMr = "mr".equals(lang) || "marathi".equals(lang);
        boolean isHi = "hi".equals(lang) || "hindi".equals(lang);

        if (evidence != null && !evidence.isEmpty()) {
            KnowledgeChunk primary = evidence.get(0);
            dto.setTitle(primary.getTitle());
            dto.setSummary(primary.getSummary());
            dto.setContent(primary.getSummary() + " " + (primary.getEscalationGuidelines() != null ? primary.getEscalationGuidelines() : ""));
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
            if (isMr) {
                dto.setTitle("सामान्य पशु आरोग्य व जैवसुरक्षा सल्ला");
                dto.setSummary("अनिर्दिष्ट सिंड्रोमिक लक्षणे नोंदवली आहेत. नोंदणीकृत पशुवैद्यकाकडून प्रत्यक्ष क्लिनिकल तपासणी करून घेणे आवश्यक आहे.");
                dto.setContent("जनावरास स्वच्छ पिण्याचे पाणी, सावली द्या आणि क्लिनिकल तपासणी होईपर्यंत निरोगी जनावरांपासून वेगळे ठेवा.");
                dto.setEscalationMessage("आपल्या गावातील पशुवैद्यकीय दवाखान्याशी त्वरित संपर्क साधा.");
                immediateActions.add("जनावरास स्वच्छ, हवेशीर गोठ्यात वेगळे ठेवा.");
                immediateActions.add("स्वच्छ व ताजे पिण्याचे पाणी मुबलक प्रमाणात द्या.");
                preventionActions.add("गोठ्याची स्वच्छता ठेवा आणि जमिनीवर चुन्याची भुकटी टाका.");
            } else if (isHi) {
                dto.setTitle("सामान्य पशु स्वास्थ्य एवं जैव सुरक्षा परामर्श");
                dto.setSummary("गैर-विशिष्ट सिंड्रोमिक लक्षण दर्ज किए गए हैं। पंजीकृत पशु चिकित्सक द्वारा प्रत्यक्ष परीक्षण आवश्यक है।");
                dto.setContent("पर्याप्त स्वच्छ पानी, छायादार स्थान प्रदान करें और जांच होने तक पशु को अलग रखें।");
                dto.setEscalationMessage("अपने नजदीकी पशु चिकित्सालय अथवा पशु चिकित्सक से तुरंत संपर्क करें।");
                immediateActions.add("पशु को साफ एवं हवादार स्थान पर अलग रखें।");
                immediateActions.add("ताजा स्वच्छ पीने का पानी उपलब्ध कराएं।");
                preventionActions.add("बाड़े की स्वच्छता बनाए रखें और फर्श पर चूने का छिड़काव करें।");
            } else {
                dto.setTitle("General Animal Health & Biosecurity Advisory");
                dto.setSummary("Non-specific syndromic signs reported. Immediate physical examination by a registered veterinarian is recommended.");
                dto.setContent("Ensure adequate clean water, shade, and isolate the animal from healthy livestock pending clinical examination.");
                dto.setEscalationMessage("Contact your village veterinary officer immediately.");
                immediateActions.add("Isolate animal in clean sheltered pen.");
                immediateActions.add("Provide fresh clean drinking water.");
                preventionActions.add("Maintain shed hygiene and apply lime wash to floors.");
            }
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
        String lang = context.getLanguage() != null ? context.getLanguage().trim().toLowerCase(Locale.ROOT) : "en";
        dto.setLanguage(lang);
        dto.setGenerationMode("RAG_GROUNDED");
        dto.setProvider(getProviderName());
        dto.setModelVersion(getModelVersion());
        dto.setEvidenceCount(evidence != null ? evidence.size() : 0);
        dto.setRiskLevel(context.getTriagePriority() != null ? context.getTriagePriority().toUpperCase(Locale.ROOT) : "URGENT");

        boolean isMr = "mr".equals(lang) || "marathi".equals(lang);
        boolean isHi = "hi".equals(lang) || "hindi".equals(lang);

        String suspected = context.getSuspectedCondition() != null ? context.getSuspectedCondition() : "Undifferentiated Malaise";
        if (isMr) {
            dto.setTitle("क्लिनिकल विभेदक व निदान मार्गदर्शन: " + suspected);
            StringBuilder summary = new StringBuilder();
            summary.append("पशू आयडी ").append(context.getAnimalId() != null ? context.getAnimalId() : "N/A");
            if (context.getSpecies() != null) summary.append(" (").append(context.getSpecies()).append(")");
            summary.append(" चे क्लिनिकल पुनरावलोकन. नोंदवलेली लक्षणे: ").append(context.getSymptoms() != null ? String.join(", ", context.getSymptoms()) : "अनिर्दिष्ट");
            summary.append(". ट्रायज वर्गीकरण: ").append(suspected).append(" [").append(dto.getRiskLevel()).append("].");
            dto.setSummary(summary.toString());
        } else if (isHi) {
            dto.setTitle("नैदानिक विभेदक एवं निदान मार्गदर्शन: " + suspected);
            StringBuilder summary = new StringBuilder();
            summary.append("पशु आईडी ").append(context.getAnimalId() != null ? context.getAnimalId() : "N/A");
            if (context.getSpecies() != null) summary.append(" (").append(context.getSpecies()).append(")");
            summary.append(" की नैदानिक समीक्षा। दर्ज लक्षण: ").append(context.getSymptoms() != null ? String.join(", ", context.getSymptoms()) : "अनिदिष्ट");
            summary.append("। ट्राइएज वर्गीकरण: ").append(suspected).append(" [").append(dto.getRiskLevel()).append("]।");
            dto.setSummary(summary.toString());
        } else {
            dto.setTitle("Clinical Differential & Diagnostic Guidance: " + suspected);
            StringBuilder summary = new StringBuilder();
            summary.append("Clinical case review for animal ID ").append(context.getAnimalId() != null ? context.getAnimalId() : "N/A");
            if (context.getSpecies() != null) summary.append(" (").append(context.getSpecies()).append(")");
            summary.append(". Syndromic presentation: ").append(context.getSymptoms() != null ? String.join(", ", context.getSymptoms()) : "Unspecified");
            summary.append(". Rule-based triage classification: ").append(suspected).append(" [").append(dto.getRiskLevel()).append("].");
            dto.setSummary(summary.toString());
        }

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
            if (isMr) {
                immediateActions.add("सविस्तर क्लिनिकल तपासणी करा (गुदद्वाराचे तापमान, नाडी, रुमेनच्या हालचाली).");
                immediateActions.add("औषधोपचारापूर्वी प्राथमिक रक्त नमुना किंवा स्वॅब संकलित करा.");
                preventionActions.add("निश्चित प्रयोगशाळा निदानापर्यंत जनावरास विलगीकरणात ठेवण्याचे निर्देश द्या.");
                dto.setContent("सविस्तर क्षेत्रीय क्लिनिकल व विभेदक तपासणी आवश्यक आहे.");
                dto.setEscalationMessage("साथीची किंवा असामान्य लक्षणे आढळल्यास जिल्हा रोग नियंत्रण कक्षास त्वरित सूचित करा.");
            } else if (isHi) {
                immediateActions.add("विस्तृत नैदानिक परीक्षण करें (गुदा तापमान, नाड़ी गति, जुगाली की स्थिति)।");
                immediateActions.add("एंटीबायोटिक शुरू करने से पूर्व प्राथमिक रक्त स्मीयर या स्वैब एकत्र करें।");
                preventionActions.add("सटीक प्रयोगशाला निदान तक पशु को कड़े पृथक्करण में रखें।");
                dto.setContent("विस्तृत नैदानिक परीक्षण एवं विभेदक निदान आवश्यक है।");
                dto.setEscalationMessage("असामान्य प्रसार दिखने पर जिला महामारी विज्ञान इकाई को सूचित करें।");
            } else {
                immediateActions.add("Perform detailed general clinical examination (rectal temp, heart rate, ruminal contractions).");
                immediateActions.add("Collect baseline blood smear / sterile diagnostic swab prior to broad-spectrum medical therapy.");
                preventionActions.add("Enforce barrier nursing and shed quarantine pending definitive laboratory diagnosis.");
                dto.setContent("Comprehensive differential workup required.");
                dto.setEscalationMessage("Notify district epidemiology surveillance cell if high morbidity is observed.");
            }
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
        String lang = context.getLanguage() != null ? context.getLanguage().trim().toLowerCase(Locale.ROOT) : "en";
        dto.setLanguage(lang);
        dto.setGenerationMode("RAG_GROUNDED");
        dto.setProvider(getProviderName());
        dto.setModelVersion(getModelVersion());
        dto.setEvidenceCount(evidence != null ? evidence.size() : 0);

        boolean isMr = "mr".equals(lang) || "marathi".equals(lang);
        boolean isHi = "hi".equals(lang) || "hindi".equals(lang);

        int riskScore = context.getRiskScore() != null ? context.getRiskScore() : 50;
        String riskLevel = riskScore >= 70 ? "HIGH" : (riskScore >= 40 ? "MEDIUM" : "LOW");
        dto.setRiskLevel(riskLevel);

        if (isMr) {
            dto.setTitle("जिल्हा पाळत सल्ला व प्रादुर्भाव नियंत्रण नियमावली: " + dto.getDistrict());
            dto.setSummary("जिल्हा " + dto.getDistrict() + " साठी AI-आधारित महामारी विज्ञान जोखीम विश्लेषण: समग्र पाळत जोखीम गुण = " 
                    + riskScore + "/100 (" + riskLevel + "). क्षेत्रीय पडताळणी आवश्यक आहे.");
        } else if (isHi) {
            dto.setTitle("जिला निगरानी परामर्श एवं प्रकोप रोकथाम प्रोटोकॉल: " + dto.getDistrict());
            dto.setSummary("जिला " + dto.getDistrict() + " हेतु AI-सहायित महामारी विज्ञान जोखिम विश्लेषण: समग्र निगरानी जोखिम स्कोर = " 
                    + riskScore + "/100 (" + riskLevel + ")। प्रत्यक्ष क्षेत्रीय सत्यापन आवश्यक है।");
        } else {
            dto.setTitle("District Surveillance Advisory & Outbreak Containment Protocol: " + dto.getDistrict());
            StringBuilder summary = new StringBuilder();
            summary.append("AI-assisted epidemiological risk intelligence for District ").append(dto.getDistrict());
            summary.append(": Composite Surveillance Risk Score = ").append(riskScore).append("/100 (").append(riskLevel).append("). ");
            summary.append("Decision-Support Signal: This metric reflects syndromic density, ML velocity indicators, and agro-climatic vector stress. ");
            summary.append("It does NOT confirm a biological disease outbreak; active on-ground field verification is required.");
            dto.setSummary(summary.toString());
        }

        double containmentKm = context.getContainmentRadiusKm() != null ? context.getContainmentRadiusKm() : zoneProperties.getDefaultContainmentRadiusKm();
        double surveillanceKm = context.getSurveillanceRadiusKm() != null ? context.getSurveillanceRadiusKm() : zoneProperties.getDefaultSurveillanceRadiusKm();

        dto.setContainmentRadiusKm(containmentKm);
        dto.setSurveillanceRadiusKm(surveillanceKm);
        dto.setZoneStatusNotice(zoneProperties.getLabel() + " (Pending Field Delineation)");

        String containmentStr = (containmentKm == (long) containmentKm) ? String.format("%d", (long) containmentKm) : String.format("%.1f", containmentKm);
        String surveillanceStr = (surveillanceKm == (long) surveillanceKm) ? String.format("%d", (long) surveillanceKm) : String.format("%.1f", surveillanceKm);

        List<String> immediateActions = new ArrayList<>();
        List<String> preventionActions = new ArrayList<>();

        if (isMr) {
            immediateActions.add(dto.getDistrict() + " मधील संशयित गावांमध्ये त्वरित शीघ्र प्रतिसाद पथक (RRVT) पाठवा.");
            immediateActions.add("प्रादुर्भाव नियंत्रण क्षेत्र (नियोजन त्रिज्या: " + containmentStr + " किमी अंतर्गत प्रतिबंध व " + surveillanceStr + " किमी बाह्य पाळत क्षेत्र) निश्चित करा.");
            immediateActions.add("तालुका पशुवैद्यकीय दवाखान्यांना सक्रिय पाहणी करण्याचे आदेश द्या.");
            preventionActions.add("राष्ट्रीय पशु रोग नियंत्रण कार्यक्रमांतर्गत (NADCP) गावनिहाय लसीकरण तपासणी करा.");
            preventionActions.add(dto.getDistrict() + " मधील जनावरांच्या हालचालींवर चेक-पोस्टद्वारे नियंत्रण ठेवा.");
            preventionActions.add("दुग्ध उत्पादक सहकारी संस्थांमध्ये जैवसुरक्षा जनजागृती मोहीम राबवा.");
            dto.setEscalationMessage("प्राथमिक क्षेत्रीय पाहणी अहवाल २४ तासांच्या आत राज्य पशुसंवर्धन आयुक्तालयास सादर करा.");
            dto.setContent("RAG-प्रमाणित मानक कार्यपद्धती व जोखीम विश्लेषणावर आधारित एकात्मिक पाळत नियमावली.");
        } else if (isHi) {
            immediateActions.add(dto.getDistrict() + " के प्रभावित क्षेत्रों में त्वरित प्रतिक्रिया दल (RRVT) तैनात करें।");
            immediateActions.add("नियंत्रण क्षेत्र (नियोजन दायरा: " + containmentStr + " किमी आंतरिक रोकथाम एवं " + surveillanceStr + " किमी बाहरी निगरानी क्षेत्र) निर्धारित करें।");
            immediateActions.add("तहसील स्तरीय पशु चिकित्सालयों को सक्रिय निगरानी के निर्देश दें।");
            preventionActions.add("राष्ट्रीय पशु रोग नियंत्रण कार्यक्रम (NADCP) के तहत ग्राम-स्तरीय टीकाकरण कवरेज की समीक्षा करें।");
            preventionActions.add(dto.getDistrict() + " में पशुओं के आवागमन पर चेक-पोस्ट निगरानी परामर्श जारी करें।");
            preventionActions.add("डेयरी सहकारी समितियों में जैव सुरक्षा जागरूकता अभियान चलाएं।");
            dto.setEscalationMessage("प्रारंभिक सत्यापन रिपोर्ट २४ घंटे के भीतर राज्य पशुपालन निदेशालय को प्रेषित करें।");
            dto.setContent("RAG-प्रमाणित मानक संचालन प्रक्रियाओं और जोखिम विश्लेषण का एकीकृत निगरानी प्रोटोकॉल।");
        } else {
            immediateActions.add("Deploy Rapid Response Veterinary Team (RRVT) to active syndromic clusters in " + dto.getDistrict() + ".");
            immediateActions.add("Establish illustrative/configurable surveillance zones (planning defaults: " + containmentStr + " km inner containment perimeter and " + surveillanceStr + " km outer surveillance buffer zone, subject to local geographical delineation and field veterinary assessment).");
            immediateActions.add("Direct taluka veterinary dispensaries to initiate daily active search and report suspected cases.");
            preventionActions.add("Audit village-level vaccination coverage under National Animal Disease Control Programme (NADCP).");
            preventionActions.add("Issue transit check-post advisory to monitor livestock movements into " + dto.getDistrict() + ".");
            preventionActions.add("Conduct biosecurity awareness drives for dairy cooperatives and smallholder farmers.");
            preventionActions.add("Surveillance zone perimeters are illustrative spatial planning tools and require physical verification and formal delineation by the District Veterinary Officer / Rapid Response Team before statutory enforcement.");
            dto.setEscalationMessage("Submit preliminary field verification findings to the State Directorate of Animal Husbandry within 24 hours.");
            dto.setContent("Integrated surveillance protocol combining RAG-grounded standard operating procedures and real-time risk intelligence.");
        }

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
