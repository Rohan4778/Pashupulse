package org.pashupulse.modules.ivr;

import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

/**
 * Multi-lingual prompt service providing localized voice prompts in
 * Marathi (mr), Hindi (hi), and English (en).
 */
@Service
public class IVRPromptService {

    public String getLanguageSelectionPrompt() {
        return "Welcome to PashuPulse Livestock Health Helpline. "
                + "मराठीसाठी 1 दाबा. "
                + "हिंदी के लिए 2 दबाएं. "
                + "For English press 3.";
    }

    public String getMainMenuPrompt(String lang) {
        return switch (lang.toLowerCase()) {
            case "hi" -> "मुख्य मेनू: बीमार पशु के लक्षण दर्ज करने के लिए 1 दबाएं। "
                    + "पिछली केस की स्थिति जांचने के लिए 2 दबाएं। "
                    + "आपातकालीन पशु चिकित्सा सहायता के लिए 3 दबाएं। "
                    + "कॉल समाप्त करने के लिए 4 दबाएं।";
            case "en" -> "Main Menu: Press 1 to report animal symptoms. "
                    + "Press 2 to check existing case status. "
                    + "Press 3 for emergency veterinary assistance. "
                    + "Press 4 to end the call.";
            default -> "मुख्य मेनू: आजारी जनावराची लक्षणे नोंदवण्यासाठी 1 दाबा. "
                    + "मागील तक्रारीची स्थिती तपासण्यासाठी 2 दाबा. "
                    + "आपत्कालीन पशुवैद्यकीय मदतीसाठी 3 दाबा. "
                    + "कॉल समाप्त करण्यासाठी 4 दाबा.";
        };
    }

    public String getAnimalSelectionPrompt(String lang, List<IVRSession.AnimalOption> animals) {
        if (animals == null || animals.isEmpty()) {
            return switch (lang.toLowerCase()) {
                case "hi" -> "आपके खाते में कोई पंजीकृत पशु नहीं मिला। कृपया अपने निकटतम पशु चिकित्सालय से संपर्क करें।";
                case "en" -> "No registered animals found for your phone number. Please contact your local veterinary dispensary.";
                default -> "तुमच्या खात्यावर नोंदणीकृत जनावरे आढळली नाहीत. कृपया स्थानिक पशुवैद्यकीय दवाखान्याशी संपर्क साधा.";
            };
        }

        StringBuilder sb = new StringBuilder();
        switch (lang.toLowerCase()) {
            case "hi" -> sb.append("कृपया बीमार पशु चुनें: ");
            case "en" -> sb.append("Please select the affected animal: ");
            default -> sb.append("कृपया आजारी जनावर निवडा: ");
        }

        for (IVRSession.AnimalOption opt : animals) {
            sb.append(opt.getIndex()).append(": ").append(opt.getName()).append(" (").append(opt.getType()).append("). ");
        }

        switch (lang.toLowerCase()) {
            case "hi" -> sb.append("संबंधित नंबर दबाएं।");
            case "en" -> sb.append("Press the corresponding number.");
            default -> sb.append("संबंधित नंबर दाबा.");
        }

        return sb.toString();
    }

    public String getSymptomMenuPrompt(String lang) {
        return switch (lang.toLowerCase()) {
            case "hi" -> "लक्षण चुनें: "
                    + "1: तेज बुखार, "
                    + "2: त्वचा पर गांठें या दाने, "
                    + "3: मुंह में छाले या अत्यधिक लार, "
                    + "4: लंगड़ाना या खुर में सूजन, "
                    + "5: चारा-पानी न खाना, "
                    + "6: खांसी या सांस लेने में तकलीफ। "
                    + "लक्षण का नंबर दबाएं।";
            case "en" -> "Select symptom: "
                    + "1 for High Fever, "
                    + "2 for Skin Nodules or Lumps, "
                    + "3 for Mouth Blisters or Drooling, "
                    + "4 for Limping or Foot Swelling, "
                    + "5 for Loss of Appetite, "
                    + "6 for Cough or Respiratory distress. "
                    + "Press the symptom number.";
            default -> "लक्षण निवडा: "
                    + "1: तीव्र ताप, "
                    + "2: अंगावर गाठी किंवा फोड, "
                    + "3: तोंडात फोड किंवा लाळ गळणे, "
                    + "4: लंगडणे किंवा खूर सुजणे, "
                    + "5: चारा न खाणे, "
                    + "6: खोकला किंवा धाप लागणे. "
                    + "लक्षण क्रमांक दाबा.";
        };
    }

    public String getConfirmationPrompt(String lang, String animalName, List<String> symptoms) {
        String symList = String.join(", ", symptoms);
        return switch (lang.toLowerCase()) {
            case "hi" -> "आपने " + animalName + " के लिए लक्षण चुने हैं: " + symList + "। "
                    + "रिपोर्ट दर्ज करने के लिए 1 दबाएं। रद्द करने के लिए 2 दबाएं।";
            case "en" -> "You have selected " + animalName + " with symptoms: " + symList + ". "
                    + "Press 1 to confirm and submit report. Press 2 to cancel.";
            default -> "तुम्ही " + animalName + " साठी निवडलेली लक्षणे: " + symList + ". "
                    + "अहवाल नोंदवण्यासाठी 1 दाबा. रद्द करण्यासाठी 2 दाबा.";
        };
    }

    public String getSuccessPrompt(String lang, String caseNumber, String priority, String doctor, Integer score) {
        return switch (lang.toLowerCase()) {
            case "hi" -> "आपकी पशु स्वास्थ्य रिपोर्ट सफलतापूर्वक दर्ज कर ली गई है। "
                    + "केस नंबर: " + caseNumber + "। "
                    + "प्राथमिकता: " + priority.toUpperCase() + " (जोखिम स्कोर: " + (score != null ? score : 80) + "/100)। "
                    + "पशु चिकित्सा अधिकारी " + doctor + " को सूचित कर दिया गया है। धन्यवाद।";
            case "en" -> "Your livestock symptom report has been registered successfully. "
                    + "Case Number: " + caseNumber + ". "
                    + "Priority: " + priority.toUpperCase() + " (Risk Score: " + (score != null ? score : 80) + "/100). "
                    + "Assigned Doctor: " + doctor + " has been notified. Thank you.";
            default -> "तुमचा आजार अहवाल यशस्वीपणे नोंदवला गेला आहे. "
                    + "केस क्रमांक: " + caseNumber + ". "
                    + "प्राधान्य: " + priority.toUpperCase() + " (धोका स्कोर: " + (score != null ? score : 80) + "/100). "
                    + "पशुवैद्यकीय अधिकारी " + doctor + " यांना सूचित करण्यात आले आहे. धन्यवाद.";
        };
    }

    public String getCaseStatusPrompt(String lang, String caseNumber, String status, String priority, String vet) {
        return switch (lang.toLowerCase()) {
            case "hi" -> "केस " + caseNumber + " की वर्तमान स्थिति: " + status + "। प्राथमिकता: " + priority + "। डॉक्टर: " + vet + "।";
            case "en" -> "Case " + caseNumber + " status is: " + status + ". Priority: " + priority + ". Doctor: " + vet + ".";
            default -> "केस " + caseNumber + " ची स्थिती: " + status + ". प्राधान्य: " + priority + ". डॉक्टर: " + vet + ".";
        };
    }

    public String getEmergencyPrompt(String lang) {
        return switch (lang.toLowerCase()) {
            case "hi" -> "आपातकालीन मोड सक्रिय। कृपया तुरंत बीमार पशु का नंबर चुनें।";
            case "en" -> "Emergency mode activated. Please select the critical animal immediately.";
            default -> "आपत्कालीन मोड सक्रिय. कृपया तातडीने आजारी जनावराचा नंबर निवडा.";
        };
    }

    public String getInvalidInputPrompt(String lang) {
        return switch (lang.toLowerCase()) {
            case "hi" -> "अमान्य इनपुट। कृपया उपलब्ध विकल्पों में से सही नंबर दबाएं।";
            case "en" -> "Invalid input. Please press a valid option from the menu.";
            default -> "अवैध इनपुट. कृपया मेनूमधील वैध नंबर दाबा.";
        };
    }

    public String getExitPrompt(String lang) {
        return switch (lang.toLowerCase()) {
            case "hi" -> "पशुपल्स हेल्पलाइन पर कॉल करने के लिए धन्यवाद। कॉल समाप्त हो रहा है।";
            case "en" -> "Thank you for calling PashuPulse Helpline. The call is now ending.";
            default -> "पशुपल्स हेल्पलाइनला कॉल केल्याबद्दल धन्यवाद. कॉल समाप्त होत आहे.";
        };
    }
}

