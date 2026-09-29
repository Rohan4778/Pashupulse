package org.pashupulse.modules.triage;

import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@Component
public class DeterministicTriageEngine {

    public TriageResultDto evaluate(String species, List<String> symptoms, String description) {
        return evaluate(species, symptoms, description, "en");
    }

    public TriageResultDto evaluate(String species, List<String> symptoms, String description, String language) {
        TriageResultDto result = new TriageResultDto();
        List<SuspectedConditionDto> suspected = new ArrayList<>();
        List<String> checks = new ArrayList<>();
        List<String> actions = new ArrayList<>();
        String zoonotic = null;

        String lang = language != null ? language.trim().toLowerCase(Locale.ROOT) : "en";
        boolean isMr = "mr".equals(lang) || "marathi".equals(lang);
        boolean isHi = "hi".equals(lang) || "hindi".equals(lang);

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
            String cond = isMr ? "संशयित लाळ-खुरकूत रोग (FMD)" 
                        : isHi ? "संभावित खुरपका-मुंहपका रोग (FMD)" 
                        : "Suspected Foot and Mouth Disease (FMD)";
            String reason = isMr ? "दुभत्या जनावरांमध्ये तोंडातील फोड व पायांच्या खुरांमधील जखमांसह तीव्र ताप. (पशुवैद्यकीय तपासणी आवश्यक)"
                          : isHi ? "खुर वाले पशुओं में मुंह के छाले व खुरों में घाव के साथ तेज बुखार। (पशु चिकित्सा पुष्टि आवश्यक)"
                          : "Pyrexia accompanied by oral vesicular lesions or interdigital coronary inflammation in cloven-hoofed animal. (Veterinary confirmation required)";
            suspected.add(new SuspectedConditionDto(cond, "High", reason));

            if (isMr) {
                checks.add("तोंडातील व्रण, जीभ आणि हिरड्यांची बारकाईने तपासणी करा.");
                checks.add("चारही पायांच्या खुरांमधील बेचके तपासा.");
                checks.add("प्रतिजन ELISA चाचणीसाठी तोंडातील स्राव संकलित करा.");
                actions.add("बाधित जनावराला कळपापासून त्वरित वेगळे (विलगीकरणात) ठेवा.");
                actions.add("पोटॅशियम परमँगनेटच्या सौम्य द्रावणाने तोंड व पाय स्वच्छ धुवा.");
            } else if (isHi) {
                checks.add("मुंह के अंदर, जीभ और मसूड़ों के छालों की जांच करें।");
                checks.add("चारों पैरों के खुरों के बीच के हिस्से का परीक्षण करें।");
                checks.add("एंटीजन एलिसा जांच हेतु मुंह के तरल का नमूना लें।");
                actions.add("प्रभावित पशु को तुरंत झुंड से अलग करें।");
                actions.add("पोटेशियम परमैंगनेट के हल्के घोल से घाव साफ करें।");
            } else {
                checks.add("Inspect buccal mucosa, tongue dorsum, and dental pad for ruptured vesicles.");
                checks.add("Examine interdigital clefts of all four hooves.");
                checks.add("Collect oral vesicular fluid in buffered transport media for antigen ELISA.");
                actions.add("Isolate animal immediately from the herd.");
                actions.add("Apply 4% sodium carbonate or mild potassium permanganate wash.");
            }
            calculatedScore = Math.max(calculatedScore, 92);
            priority = "critical";
            riskLevel = "CRITICAL";
        }

        // 2. Lumpy Skin Disease (LSD) Rule
        if ((spec.equals("cow") || spec.equals("buffalo")) && hasSkin && (hasFever || hasAnorexia)) {
            String cond = isMr ? "संशयित लंपी त्वचा रोग (LSD)"
                        : isHi ? "संभावित लंपी त्वचा रोग (LSD)"
                        : "Suspected Lumpy Skin Disease (LSD)";
            String reason = isMr ? "गुरांमध्ये अंगावर गाठी (गाठीदार पुरळ) आणि तीव्र ताप. (पशुवैद्यकीय तपासणी आवश्यक)"
                          : isHi ? "गोवंश में त्वचा पर गांठें और तेज बुखार की स्थिति। (पशु चिकित्सा पुष्टि आवश्यक)"
                          : "Cutaneous circumscribed nodular eruptions accompanied by pyrexia in bovines. (Veterinary confirmation required)";
            suspected.add(new SuspectedConditionDto(cond, "High", reason));

            if (isMr) {
                checks.add("मानेजवळील आणि मांडीजवळील लिम्फ नोड्स हाताने तपासा.");
                checks.add("गळकमळ आणि पायांवर सूज आहे का ते तपासा.");
                checks.add("कॅप्रिपॉक्सव्हायरस PCR चाचणीसाठी त्वचेच्या खपल्यांचे नमुने घ्या.");
                actions.add("गोठ्यात डास, माश्या आणि गोचीड प्रतिबंधक फवारणी करा.");
                actions.add("रोग प्रसार रोखण्यासाठी बाधित जनावराला स्वतंत्र गोठ्यात ठेवा.");
            } else if (isHi) {
                checks.add("गर्दन व जांघ की सतही लिम्फ ग्रंथियों की जांच करें।");
                checks.add("गलकंबल और पैरों में सूजन की जांच करें।");
                checks.add("कैप्रिपॉक्सवायरस पीसीआर पुष्टि हेतु त्वचा की पपड़ी का नमूना एकत्र करें।");
                actions.add("बाड़े में मच्छर, मक्खी और चिचड़ी रोधी कीटनाशक का छिड़काव करें।");
                actions.add("संक्रमण रोकने के लिए पशु को कड़े क्वारंटाइन में रखें।");
            } else {
                checks.add("Palpate prescapular and precrural superficial lymph nodes.");
                checks.add("Check for edema in dewlap, brisket, and distal limbs.");
                checks.add("Collect skin scab biopsies for Capripoxvirus PCR confirmation.");
                actions.add("Apply mosquito/tick vector repellents in the shed.");
                actions.add("Strictly quarantine animal to avoid vector transmission.");
            }
            calculatedScore = Math.max(calculatedScore, 88);
            if (!priority.equals("critical")) priority = "urgent";
            if (!riskLevel.equals("CRITICAL")) riskLevel = "HIGH";
        }

        // 3. Contagious Ecthyma (Orf) in Small Ruminants
        if ((spec.equals("goat") || spec.equals("sheep")) && hasSkin && (hasAnorexia || hasMouth || hasFever)) {
            String cond = isMr ? "संशयित संसर्गजन्य एक्थिमा (Orf / तोंडाचे खवले)"
                        : isHi ? "संभावित संक्रामक एक्टिमा (Orf / मुँह के छाले)"
                        : "Suspected Contagious Ecthyma (Orf / Scabby Mouth)";
            String reason = isMr ? "शेळ्या-मेंढ्यांच्या ओठांभोवती आणि नाकाजवळ खरुजासारख्या खपल्या. (पशुवैद्यकीय तपासणी आवश्यक)"
                          : isHi ? "भेड़-बकरियों के होंठों और थूथन के पास पपड़ीदार घाव। (पशु चिकित्सा पुष्टि आवश्यक)"
                          : "Crusty papules and proliferative scabs localized around lips and commissures in small ruminants. (Veterinary confirmation required)";
            suspected.add(new SuspectedConditionDto(cond, "High", reason));

            if (isMr) {
                checks.add("पीपीआर (PPR) आजाराची शक्यता नाकारण्यासाठी तोंडाच्या आतील भागाची तपासणी करा.");
                checks.add("पीसीआर चाचणीसाठी निर्जंतुक खपल्यांचा नमुना घ्या.");
                actions.add("जखमांवर ग्लिसरीन-आयोडीनचे ५% मिश्रण लावा.");
                actions.add("जनावरास मऊ व पौष्टिक आहार/पेज द्या.");
                zoonotic = "सावधान: ऑर्फ (Orf / Parapoxvirus) हा मानवामध्ये पसरू शकणारा संसर्गजन्य रोग आहे. तपासणी करताना हातमोजे वापरा.";
            } else if (isHi) {
                checks.add("पीपीआर (PPR) रोग की संभावना जांचने के लिए मुंह के अंदरूनी भाग का परीक्षण करें।");
                checks.add("पीसीआर जांच हेतु जीवाणुरहित पपड़ी का नमूना लें।");
                actions.add("घावों पर ५% ग्लिसरीन-आयोडीन का लेप लगाएं।");
                actions.add("पशु को नरम व पौष्टिक दलिया आहार दें।");
                zoonotic = "चेतावनी: ऑर्फ (Orf / Parapoxvirus) जूनोटिक बीमारी है जो इंसानों में फैल सकती है। छूते समय डिस्पोजेबल दस्ताने पहनें।";
            } else {
                checks.add("Examine buccal cavity to rule out systemic Peste des Petits Ruminants (PPR).");
                checks.add("Collect sterile scabs for PCR examination.");
                actions.add("Apply topical 5% Glycerine-Iodine solution to crusty lesions.");
                actions.add("Provide soft nutritious mash or gruel feed.");
                zoonotic = "CAUTION: Orf (Parapoxvirus) is zoonotic to humans. Wear disposable gloves when touching lesions.";
            }
            calculatedScore = Math.max(calculatedScore, 75);
            if (!priority.equals("critical")) priority = "urgent";
            if (riskLevel.equals("LOW")) riskLevel = "MEDIUM";
        }

        // 4. Peste des Petits Ruminants (PPR) Rule
        if ((spec.equals("goat") || spec.equals("sheep")) && hasFever && (hasDiarrhea || hasRespiratory || hasMouth)) {
            String cond = isMr ? "संशयित पीपीआर रोग (PPR - शेळ्यांमधील देवी)"
                        : isHi ? "संभावित पीपीआर रोग (PPR)"
                        : "Suspected Peste des Petits Ruminants (PPR)";
            String reason = isMr ? "शेळ्या-मेंढ्यांमध्ये ताप, नाकातून स्राव, तोंडातील व्रण आणि जुलाब. (पशुवैद्यकीय तपासणी आवश्यक)"
                          : isHi ? "बकरियों में बुखार, नाक से स्राव, मुंह में घाव एवं दस्त की स्थिति। (पशु चिकित्सा पुष्टि आवश्यक)"
                          : "Pyrexia with catarrhal discharge, oral necrotic erosions, or enteritis in caprine/ovine stock. (Veterinary confirmation required)";
            suspected.add(new SuspectedConditionDto(cond, "Moderate", reason));

            if (isMr) {
                checks.add("गुदद्वाराचे तापमान मोजा आणि डोळ्यांमधील स्राव तपासा.");
                checks.add("PPRV RT-PCR चाचणीसाठी नाक व डोळ्यांचा स्वॅब संकलित करा.");
                actions.add("डिहायड्रेशन रोखण्यासाठी जनावरास ओआरएस (इलेक्ट्रोलाइट) पाणी द्या.");
            } else if (isHi) {
                checks.add("गुदा का तापमान मापें और आंखों के स्राव का परीक्षण करें।");
                checks.add("पीपीआरवी आरटी-पीसीआर जांच हेतु नाक और आंख का स्वैब लें।");
                actions.add("निर्जलीकरण रोकने के लिए ओरल रिहाइड्रेशन इलेक्ट्रोलाइट्स दें।");
            } else {
                checks.add("Check rectal temperature; check conjunctiva for discharge.");
                checks.add("Collect nasal and conjunctival swabs for PPRV RT-PCR.");
                actions.add("Administer oral rehydration electrolytes to combat dehydration.");
            }
            calculatedScore = Math.max(calculatedScore, 86);
            if (!priority.equals("critical")) priority = "urgent";
            if (!riskLevel.equals("CRITICAL")) riskLevel = "HIGH";
        }

        // 5. General / Lameness / Foot Rot
        if (hasLameness && suspected.isEmpty()) {
            String cond = isMr ? "संशयित खूर कुजणे (Foot Rot) / खुराची दुखापत"
                        : isHi ? "संभावित खुर सड़न (Foot Rot) / खुर की चोट"
                        : "Suspected Interdigital Necrobacillosis (Foot Rot) / Sole Injury";
            String reason = isMr ? "तोंडातील फोडांशिवाय केवळ खुरांमध्ये स्थानिक वेदना व सूज. (पशुवैद्यकीय तपासणी आवश्यक)"
                          : isHi ? "बिना छालों के केवल खुरों में स्थानीय दर्द और सूजन। (पशु चिकित्सा पुष्टि आवश्यक)"
                          : "Localized digital pain and inflammation without systemic vesicular spread. (Veterinary confirmation required)";
            suspected.add(new SuspectedConditionDto(cond, "Moderate", reason));

            if (isMr) {
                checks.add("खुरांमधील बेचके स्वच्छ करून खडे, जखम किंवा दुर्गंधीची तपासणी करा.");
                actions.add("जनावराला कोरड्या व स्वच्छ जागेवर ठेवा; ५% कॉपर सल्फेटच्या पाण्याने पाय धुवा.");
            } else if (isHi) {
                checks.add("खुरों के बीच सफाई कर पत्थर, चुभन या दुर्गंध की जांच करें।");
                actions.add("पशु को सूखे और साफ स्थान पर रखें; ५% कॉपर सल्फेट के घोल से खुर धोएं।");
            } else {
                checks.add("Clean and inspect interdigital space for foreign stones, puncture wounds, or necrotic odor.");
                actions.add("Keep feet in clean, dry shelter; prepare 5% copper sulphate footbath.");
            }
            calculatedScore = Math.max(calculatedScore, 55);
            priority = "routine";
            riskLevel = "MEDIUM";
        }

        // Fallback default if no specific syndromic match
        if (suspected.isEmpty()) {
            String cond = isMr ? "अनिर्दिष्ट गुरांचे/शेळ्यांचे आजारपण (Malaise)"
                        : isHi ? "अनिर्दिष्ट गोजातीय/बकरी अस्वस्थता (Malaise)"
                        : "Unspecified Bovine/Caprine Malaise";
            String reason = isMr ? "अनिर्दिष्ट सिंड्रोमिक लक्षणे नोंदवली आहेत. प्रत्यक्ष क्लिनिकल तपासणी आवश्यक आहे."
                          : isHi ? "गैर-विशिष्ट लक्षण दर्ज। मौके पर प्रत्यक्ष नैदानिक जांच आवश्यक है।"
                          : "Non-specific syndromic signs reported. On-site clinical evaluation required.";
            suspected.add(new SuspectedConditionDto(cond, "Moderate", reason));

            if (isMr) {
                checks.add("गुदद्वाराचे तापमान, श्वसन गती व हृदयाचे ठोके नोंदवा.");
                checks.add("रुमेनच्या (पोटाच्या) हालचाली आणि चारा खाण्याचे प्रमाण तपासा.");
                actions.add("स्वच्छ पिण्याचे पाणी आणि सावली उपलब्ध करून द्या.");
            } else if (isHi) {
                checks.add("गुदा तापमान, श्वसन दर एवं हृदय गति दर्ज करें।");
                checks.add("पेट की गतिविधियों और चारा खाने की मात्रा की जांच करें।");
                actions.add("ताजा स्वच्छ पीने का पानी और छायादार स्थान प्रदान करें।");
            } else {
                checks.add("Record rectal temperature, respiratory rate, and heart rate.");
                checks.add("Inspect ruminal contractions and feed intake.");
                actions.add("Provide fresh clean drinking water and shade.");
            }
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
