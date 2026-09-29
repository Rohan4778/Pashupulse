package org.pashupulse.modules.advisory.rag;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.pashupulse.modules.ai.gemini.GeminiAiProvider;
import org.pashupulse.modules.cases.SurveillanceCase;
import org.pashupulse.modules.cases.SurveillanceCaseRepository;
import org.pashupulse.modules.risk.ai.AiRiskIntelligenceService;
import org.pashupulse.modules.risk.ai.AiRiskPredictionDto;
import org.springframework.security.access.AccessDeniedException;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class RagKnowledgeCoverageTest {

    @Mock
    private RagAdvisoryRepository ragAdvisoryRepository;

    @Mock
    private SurveillanceCaseRepository caseRepository;

    @Mock
    private AiRiskIntelligenceService riskIntelligenceService;

    @Mock
    private GeminiAiProvider mockGeminiAiProvider;

    private DefaultKnowledgeRetriever knowledgeRetriever;
    private AdvisorySafetyValidator safetyValidator;
    private LocalGroundedAdvisoryProvider localProvider;
    private AdvisoryGenerationService generationService;
    private ObjectMapper objectMapper;

    @BeforeEach
    void setUp() {
        knowledgeRetriever = new DefaultKnowledgeRetriever();
        safetyValidator = new AdvisorySafetyValidator();
        localProvider = new LocalGroundedAdvisoryProvider(safetyValidator);
        objectMapper = new ObjectMapper();

        generationService = new AdvisoryGenerationService(
                knowledgeRetriever,
                localProvider,
                null,
                safetyValidator,
                ragAdvisoryRepository,
                caseRepository,
                riskIntelligenceService,
                objectMapper
        );
    }

    // ==========================================
    // 1-3. FMD (English, Marathi, Hindi)
    // ==========================================
    @Test
    @DisplayName("1. FMD English: Grounded retrieval with NADCP citation and non-drug isolation care")
    void testFmdEnglish() {
        AdvisoryContext ctx = new AdvisoryContext();
        ctx.setSpecies("cow");
        ctx.setSuspectedCondition("Foot and Mouth Disease");
        ctx.setSymptoms(List.of("mouth blisters", "salivation", "lameness"));
        ctx.setLanguage("en");

        GeneratedAdvisoryDto adv = generationService.generateFarmerAdvisory(ctx);
        assertNotNull(adv);
        assertEquals("FARMER", adv.getRole());
        assertEquals("en", adv.getLanguage());
        assertTrue(adv.getTitle().toLowerCase().contains("fmd") || adv.getTitle().toLowerCase().contains("foot and mouth"));
        assertTrue(adv.getImmediateActions().stream().anyMatch(a -> a.toLowerCase().contains("isolate")));
        assertTrue(adv.getImmediateActions().stream().anyMatch(a -> a.contains("Potassium Permanganate") || a.contains("Sodium Bicarbonate")));
        assertFalse(adv.getSources().isEmpty());
        assertTrue(adv.getSources().get(0).getTitle().contains("NADCP") || adv.getSources().get(0).getOrganization().contains("DAHD"));
    }

    @Test
    @DisplayName("2. FMD Marathi: Localized farmer care with vernacular mouth wash and isolation")
    void testFmdMarathi() {
        AdvisoryContext ctx = new AdvisoryContext();
        ctx.setSpecies("cow");
        ctx.setSuspectedCondition("लाळ्या खुरकूत");
        ctx.setSymptoms(List.of("तोंडात फोड", "लाळ गळणे"));
        ctx.setLanguage("mr");

        GeneratedAdvisoryDto adv = generationService.generateFarmerAdvisory(ctx);
        assertNotNull(adv);
        assertEquals("mr", adv.getLanguage());
        assertTrue(adv.getTitle().contains("खुरकूत") || adv.getTitle().contains("FMD"));
        assertTrue(adv.getImmediateActions().stream().anyMatch(a -> a.contains("वेगळे बांधा") || a.contains("मऊ")));
        assertTrue(adv.getImmediateActions().stream().anyMatch(a -> a.contains("पोटॅशियम परमँगनेट") || a.contains("सोड्याच्या")));
        assertFalse(adv.getSources().isEmpty());
    }

    @Test
    @DisplayName("3. FMD Hindi: Localized farmer care with non-drug mouth rinse and prompt escalation")
    void testFmdHindi() {
        AdvisoryContext ctx = new AdvisoryContext();
        ctx.setSpecies("cow");
        ctx.setSuspectedCondition("खुरपका-मुंहपका");
        ctx.setSymptoms(List.of("मुंह में छाले", "लार टपकना"));
        ctx.setLanguage("hi");

        GeneratedAdvisoryDto adv = generationService.generateFarmerAdvisory(ctx);
        assertNotNull(adv);
        assertEquals("hi", adv.getLanguage());
        assertTrue(adv.getTitle().contains("खुरपका") || adv.getTitle().contains("FMD"));
        assertTrue(adv.getImmediateActions().stream().anyMatch(a -> a.contains("अलग") || a.contains("बाड़े")));
        assertTrue(adv.getImmediateActions().stream().anyMatch(a -> a.contains("पोटेशियम परमैंगनेट") || a.contains("सोडे")));
        assertFalse(adv.getSources().isEmpty());
    }

    // ==========================================
    // 4-6. LSD (English, Marathi, Hindi)
    // ==========================================
    @Test
    @DisplayName("4. LSD English: Vector defense, neem oil, and NIVEDI advisory citations")
    void testLsdEnglish() {
        AdvisoryContext ctx = new AdvisoryContext();
        ctx.setSpecies("cow");
        ctx.setSuspectedCondition("Lumpy Skin Disease");
        ctx.setSymptoms(List.of("nodules", "skin lumps", "fever"));
        ctx.setLanguage("en");

        GeneratedAdvisoryDto adv = generationService.generateFarmerAdvisory(ctx);
        assertNotNull(adv);
        assertEquals("en", adv.getLanguage());
        assertTrue(adv.getTitle().contains("LSD") || adv.getTitle().contains("Lumpy"));
        assertTrue(adv.getImmediateActions().stream().anyMatch(a -> a.toLowerCase().contains("neem oil") || a.toLowerCase().contains("insect")));
        assertTrue(adv.getSources().stream().anyMatch(s -> s.getTitle().contains("Lumpy Skin") || s.getOrganization().contains("NIVEDI")));
    }

    @Test
    @DisplayName("5. LSD Marathi: Vernacular vector smoke, herbal fly defense, and isolation")
    void testLsdMarathi() {
        AdvisoryContext ctx = new AdvisoryContext();
        ctx.setSpecies("cow");
        ctx.setSuspectedCondition("लंपी त्वचा रोग");
        ctx.setSymptoms(List.of("गाठी", "ताप"));
        ctx.setLanguage("mr");

        GeneratedAdvisoryDto adv = generationService.generateFarmerAdvisory(ctx);
        assertNotNull(adv);
        assertEquals("mr", adv.getLanguage());
        assertTrue(adv.getTitle().contains("लंपी") || adv.getTitle().contains("LSD"));
        assertTrue(adv.getImmediateActions().stream().anyMatch(a -> a.contains("कडुनिंबाचे") || a.contains("मच्छरदाणी") || a.contains("वेगळे")));
        assertFalse(adv.getSources().isEmpty());
    }

    @Test
    @DisplayName("6. LSD Hindi: Hindi vector netting, neem repellent, and veterinary contact")
    void testLsdHindi() {
        AdvisoryContext ctx = new AdvisoryContext();
        ctx.setSpecies("cow");
        ctx.setSuspectedCondition("लंपी त्वचा रोग");
        ctx.setSymptoms(List.of("गांठें", "बुखार"));
        ctx.setLanguage("hi");

        GeneratedAdvisoryDto adv = generationService.generateFarmerAdvisory(ctx);
        assertNotNull(adv);
        assertEquals("hi", adv.getLanguage());
        assertTrue(adv.getTitle().contains("लंपी") || adv.getTitle().contains("LSD"));
        assertTrue(adv.getImmediateActions().stream().anyMatch(a -> a.contains("नीम") || a.contains("मच्छरदानी") || a.contains("अलग")));
        assertFalse(adv.getSources().isEmpty());
    }

    // ==========================================
    // 7-9. PPR (English, Marathi, Hindi)
    // ==========================================
    @Test
    @DisplayName("7. PPR English: Small ruminant hydration, ORS guidance, and IVRI citations")
    void testPprEnglish() {
        AdvisoryContext ctx = new AdvisoryContext();
        ctx.setSpecies("goat");
        ctx.setSuspectedCondition("Peste des Petits Ruminants");
        ctx.setSymptoms(List.of("mouth erosions", "diarrhea", "nasal discharge"));
        ctx.setLanguage("en");

        GeneratedAdvisoryDto adv = generationService.generateFarmerAdvisory(ctx);
        assertNotNull(adv);
        assertEquals("en", adv.getLanguage());
        assertTrue(adv.getTitle().contains("PPR") || adv.getTitle().contains("Ruminants"));
        assertTrue(adv.getImmediateActions().stream().anyMatch(a -> a.contains("Oral Rehydration") || a.contains("ORS")));
        assertTrue(adv.getSources().stream().anyMatch(s -> s.getTitle().contains("PPR") || s.getOrganization().contains("IVRI")));
    }

    @Test
    @DisplayName("8. PPR Marathi: Small ruminant ORS hydration, pen isolation, and vet escalation")
    void testPprMarathi() {
        AdvisoryContext ctx = new AdvisoryContext();
        ctx.setSpecies("goat");
        ctx.setSuspectedCondition("शेळी-मेंढी प्लेग");
        ctx.setSymptoms(List.of("तीव्र ताप", "पातळ संडास", "शेंबूड"));
        ctx.setLanguage("mr");

        GeneratedAdvisoryDto adv = generationService.generateFarmerAdvisory(ctx);
        assertNotNull(adv);
        assertEquals("mr", adv.getLanguage());
        assertTrue(adv.getTitle().contains("PPR") || adv.getTitle().contains("प्लेग"));
        assertTrue(adv.getImmediateActions().stream().anyMatch(a -> a.contains("ओआरएस") || a.contains("मीठ-गूळ")));
        assertFalse(adv.getSources().isEmpty());
    }

    @Test
    @DisplayName("9. PPR Hindi: Small ruminant hydration with ORS and shelter isolation")
    void testPprHindi() {
        AdvisoryContext ctx = new AdvisoryContext();
        ctx.setSpecies("goat");
        ctx.setSuspectedCondition("बकरी-भेड़ प्लेग");
        ctx.setSymptoms(List.of("दस्त", "मुंह में छाले"));
        ctx.setLanguage("hi");

        GeneratedAdvisoryDto adv = generationService.generateFarmerAdvisory(ctx);
        assertNotNull(adv);
        assertEquals("hi", adv.getLanguage());
        assertTrue(adv.getTitle().contains("PPR") || adv.getTitle().contains("प्लेग"));
        assertTrue(adv.getImmediateActions().stream().anyMatch(a -> a.contains("ओआरएस") || a.contains("नमक-गुड़")));
        assertFalse(adv.getSources().isEmpty());
    }

    // ==========================================
    // 10-12. ORF (English, Marathi, Hindi)
    // ==========================================
    @Test
    @DisplayName("10. Orf English: Crusty mouth scabs with mandatory ZOONOTIC glove protection")
    void testOrfEnglish() {
        AdvisoryContext ctx = new AdvisoryContext();
        ctx.setSpecies("goat");
        ctx.setSuspectedCondition("Contagious Ecthyma");
        ctx.setSymptoms(List.of("scabs on lips", "crusty mouth"));
        ctx.setLanguage("en");

        GeneratedAdvisoryDto adv = generationService.generateFarmerAdvisory(ctx);
        assertNotNull(adv);
        assertEquals("en", adv.getLanguage());
        assertTrue(adv.getTitle().toLowerCase().contains("orf") || adv.getTitle().toLowerCase().contains("ecthyma"));
        assertTrue(adv.getImmediateActions().stream().anyMatch(a -> a.toLowerCase().contains("gloves") || a.toLowerCase().contains("zoonotic")));
        assertTrue(adv.getSources().stream().anyMatch(s -> s.getTitle().contains("Ecthyma") || s.getOrganization().contains("CIRG")));
    }

    @Test
    @DisplayName("11. Orf Marathi: Vernacular scabby mouth with explicit rubber glove human protection")
    void testOrfMarathi() {
        AdvisoryContext ctx = new AdvisoryContext();
        ctx.setSpecies("goat");
        ctx.setSuspectedCondition("तोंडखुरी");
        ctx.setSymptoms(List.of("ओठांवर खपल्या", "फोड"));
        ctx.setLanguage("mr");

        GeneratedAdvisoryDto adv = generationService.generateFarmerAdvisory(ctx);
        assertNotNull(adv);
        assertEquals("mr", adv.getLanguage());
        assertTrue(adv.getTitle().contains("Orf") || adv.getTitle().contains("तोंडखुरी"));
        assertTrue(adv.getImmediateActions().stream().anyMatch(a -> a.contains("हातमोजे") || a.contains("Gloves")));
        assertFalse(adv.getSources().isEmpty());
    }

    @Test
    @DisplayName("12. Orf Hindi: Hindi scabby mouth with mandatory glove warning for handlers")
    void testOrfHindi() {
        AdvisoryContext ctx = new AdvisoryContext();
        ctx.setSpecies("goat");
        ctx.setSuspectedCondition("संक्रामक मुँहपका");
        ctx.setSymptoms(List.of("होंठों पर पपड़ी", "घाव"));
        ctx.setLanguage("hi");

        GeneratedAdvisoryDto adv = generationService.generateFarmerAdvisory(ctx);
        assertNotNull(adv);
        assertEquals("hi", adv.getLanguage());
        assertTrue(adv.getTitle().contains("Orf") || adv.getTitle().contains("मुँहपका"));
        assertTrue(adv.getImmediateActions().stream().anyMatch(a -> a.contains("दस्ताने") || a.contains("Gloves")));
        assertFalse(adv.getSources().isEmpty());
    }

    // ==========================================
    // 13-15. HS (English, Marathi, Hindi)
    // ==========================================
    @Test
    @DisplayName("13. HS English: LIFE-THREATENING EMERGENCY, non-incision warning, and DAHD-IVRI citations")
    void testHsEnglish() {
        AdvisoryContext ctx = new AdvisoryContext();
        ctx.setSpecies("cow");
        ctx.setSuspectedCondition("Haemorrhagic Septicaemia");
        ctx.setSymptoms(List.of("throat swelling", "high fever", "respiratory distress"));
        ctx.setLanguage("en");

        GeneratedAdvisoryDto adv = generationService.generateFarmerAdvisory(ctx);
        assertNotNull(adv);
        assertEquals("en", adv.getLanguage());
        assertTrue(adv.getTitle().contains("HS") || adv.getTitle().contains("Haemorrhagic"));
        assertTrue(adv.getImmediateActions().stream().anyMatch(a -> a.toLowerCase().contains("call a veterinarian immediately")));
        assertTrue(adv.getImmediateActions().stream().anyMatch(a -> a.toLowerCase().contains("do not compress or incise")));
        assertTrue(adv.getSources().stream().anyMatch(s -> s.getTitle().contains("Haemorrhagic") || s.getOrganization().contains("IVRI")));
    }

    @Test
    @DisplayName("14. HS Marathi: घटसर्प आणीबाणी, तातडीने डॉक्टर पाचारण व सुजेवर चीर न मारण्याचा सल्ला")
    void testHsMarathi() {
        AdvisoryContext ctx = new AdvisoryContext();
        ctx.setSpecies("buffalo");
        ctx.setSuspectedCondition("घटसर्प");
        ctx.setSymptoms(List.of("गळ्याखाली सूज", "धाप लागणे"));
        ctx.setLanguage("mr");

        GeneratedAdvisoryDto adv = generationService.generateFarmerAdvisory(ctx);
        assertNotNull(adv);
        assertEquals("mr", adv.getLanguage());
        assertTrue(adv.getTitle().contains("घटसर्प") || adv.getTitle().contains("HS"));
        assertTrue(adv.getImmediateActions().stream().anyMatch(a -> a.contains("पशुवैद्यकीय अधिकाऱ्यांना तात्काळ बोलवा")));
        assertTrue(adv.getImmediateActions().stream().anyMatch(a -> a.contains("कापू नका") || a.contains("दाबू नका")));
        assertFalse(adv.getSources().isEmpty());
    }

    @Test
    @DisplayName("15. HS Hindi: गलघोंटू आपातकाल, तुरंत डॉक्टर को बुलाना एवं सूजन पर चीरा न लगाना")
    void testHsHindi() {
        AdvisoryContext ctx = new AdvisoryContext();
        ctx.setSpecies("buffalo");
        ctx.setSuspectedCondition("गलघोंटू");
        ctx.setSymptoms(List.of("गले में सूजन", "तेज बुखार"));
        ctx.setLanguage("hi");

        GeneratedAdvisoryDto adv = generationService.generateFarmerAdvisory(ctx);
        assertNotNull(adv);
        assertEquals("hi", adv.getLanguage());
        assertTrue(adv.getTitle().contains("गलघोंटू") || adv.getTitle().contains("HS"));
        assertTrue(adv.getImmediateActions().stream().anyMatch(a -> a.contains("पशु चिकित्सक को बुलाएं")));
        assertTrue(adv.getImmediateActions().stream().anyMatch(a -> a.contains("चीरा न लगाएं")));
        assertFalse(adv.getSources().isEmpty());
    }

    // ==========================================
    // 16-18. BQ (English, Marathi, Hindi)
    // ==========================================
    @Test
    @DisplayName("16. BQ English: LIFE-THREATENING EMERGENCY, crepitation crackle, no incising muscle swelling")
    void testBqEnglish() {
        AdvisoryContext ctx = new AdvisoryContext();
        ctx.setSpecies("cow");
        ctx.setSuspectedCondition("Black Quarter");
        ctx.setSymptoms(List.of("acute lameness", "swelling in thigh", "crackling sound"));
        ctx.setLanguage("en");

        GeneratedAdvisoryDto adv = generationService.generateFarmerAdvisory(ctx);
        assertNotNull(adv);
        assertEquals("en", adv.getLanguage());
        assertTrue(adv.getTitle().contains("BQ") || adv.getTitle().contains("Black Quarter"));
        assertTrue(adv.getImmediateActions().stream().anyMatch(a -> a.toLowerCase().contains("call a registered veterinarian immediately")));
        assertTrue(adv.getImmediateActions().stream().anyMatch(a -> a.toLowerCase().contains("do not cut, open, or incise")));
        assertTrue(adv.getSources().stream().anyMatch(s -> s.getTitle().contains("Clostridial") || s.getTitle().contains("Black Quarter")));
    }

    @Test
    @DisplayName("17. BQ Marathi: एकटांग्या/फऱ्या आणीबाणी, कुरकूर आवाज (क्रेपिटेशन) व सुजेवर चीर न मारणे")
    void testBqMarathi() {
        AdvisoryContext ctx = new AdvisoryContext();
        ctx.setSpecies("cow");
        ctx.setSuspectedCondition("एकटांग्या");
        ctx.setSymptoms(List.of("लंगडणे", "मांडीवर सूज"));
        ctx.setLanguage("mr");

        GeneratedAdvisoryDto adv = generationService.generateFarmerAdvisory(ctx);
        assertNotNull(adv);
        assertEquals("mr", adv.getLanguage());
        assertTrue(adv.getTitle().contains("एकटांग्या") || adv.getTitle().contains("BQ"));
        assertTrue(adv.getImmediateActions().stream().anyMatch(a -> a.contains("पशुवैद्यकीय डॉक्टरांना पाचारण करा")));
        assertTrue(adv.getImmediateActions().stream().anyMatch(a -> a.contains("चीर मारू नका") || a.contains("कापू नका")));
        assertFalse(adv.getSources().isEmpty());
    }

    @Test
    @DisplayName("18. BQ Hindi: जहरबाद/लंगड़ा बुखार, क्रेपिटेशन लक्षण एवं सूजन पर चीरा न लगाने का निर्देश")
    void testBqHindi() {
        AdvisoryContext ctx = new AdvisoryContext();
        ctx.setSpecies("cow");
        ctx.setSuspectedCondition("जहरबाद");
        ctx.setSymptoms(List.of("लंगड़ापन", "जांघ में सूजन"));
        ctx.setLanguage("hi");

        GeneratedAdvisoryDto adv = generationService.generateFarmerAdvisory(ctx);
        assertNotNull(adv);
        assertEquals("hi", adv.getLanguage());
        assertTrue(adv.getTitle().contains("जहरबाद") || adv.getTitle().contains("BQ"));
        assertTrue(adv.getImmediateActions().stream().anyMatch(a -> a.contains("पशु चिकित्सक को बुलाएं")));
        assertTrue(adv.getImmediateActions().stream().anyMatch(a -> a.contains("चीरा न लगाएं")));
        assertFalse(adv.getSources().isEmpty());
    }

    // ==========================================
    // 19-21. General Biosecurity (EN, MR, HI)
    // ==========================================
    @Test
    @DisplayName("19. Biosecurity English: Farm sanitation, slaked lime wash, and DAHD standards")
    void testBiosecurityEnglish() {
        AdvisoryContext ctx = new AdvisoryContext();
        ctx.setSpecies("cow");
        ctx.setSuspectedCondition("GENERAL_BIOSECURITY");
        ctx.setSymptoms(List.of("hygiene", "monsoon care"));
        ctx.setLanguage("en");

        GeneratedAdvisoryDto adv = generationService.generateFarmerAdvisory(ctx);
        assertNotNull(adv);
        assertEquals("en", adv.getLanguage());
        assertTrue(adv.getTitle().toLowerCase().contains("biosecurity") || adv.getTitle().toLowerCase().contains("hygiene"));
        assertTrue(adv.getImmediateActions().stream().anyMatch(a -> a.toLowerCase().contains("clean") || a.toLowerCase().contains("shed")));
        assertTrue(adv.getSources().stream().anyMatch(s -> s.getTitle().contains("Biosecurity") || s.getOrganization().contains("DAHD")));
    }

    @Test
    @DisplayName("20. Biosecurity Marathi: गोठा स्वच्छता, चुन्याची पावडर व १४ दिवस विलगीकरण")
    void testBiosecurityMarathi() {
        AdvisoryContext ctx = new AdvisoryContext();
        ctx.setSpecies("cow");
        ctx.setSuspectedCondition("GENERAL_BIOSECURITY");
        ctx.setSymptoms(List.of("स्वच्छता", "पावसाळी काळजी"));
        ctx.setLanguage("mr");

        GeneratedAdvisoryDto adv = generationService.generateFarmerAdvisory(ctx);
        assertNotNull(adv);
        assertEquals("mr", adv.getLanguage());
        assertTrue(adv.getTitle().contains("स्वच्छता") || adv.getTitle().contains("जैवसुरक्षा"));
        assertTrue(adv.getImmediateActions().stream().anyMatch(a -> a.contains("गोठा") || a.contains("स्वच्छ")));
        assertFalse(adv.getSources().isEmpty());
    }

    @Test
    @DisplayName("21. Biosecurity Hindi: पशुशाला स्वच्छता, बुझा चूना एवं नए पशुओं का 14 दिन संगरोध")
    void testBiosecurityHindi() {
        AdvisoryContext ctx = new AdvisoryContext();
        ctx.setSpecies("cow");
        ctx.setSuspectedCondition("GENERAL_BIOSECURITY");
        ctx.setSymptoms(List.of("सफाई", "देखभाल"));
        ctx.setLanguage("hi");

        GeneratedAdvisoryDto adv = generationService.generateFarmerAdvisory(ctx);
        assertNotNull(adv);
        assertEquals("hi", adv.getLanguage());
        assertTrue(adv.getTitle().contains("स्वच्छता") || adv.getTitle().contains("सुरक्षा"));
        assertTrue(adv.getImmediateActions().stream().anyMatch(a -> a.contains("बाड़े") || a.contains("सफाई") || a.contains("गोबर")));
        assertFalse(adv.getSources().isEmpty());
    }

    // ==========================================
    // 22-24. RBAC Boundaries (Farmer, Vet, Officer)
    // ==========================================
    @Test
    @DisplayName("22. Farmer RBAC: Farmer cannot view another farmer's case advisory")
    void testFarmerRbac() {
        SurveillanceCase sc = new SurveillanceCase();
        sc.setId("CAS-9001");
        sc.setFarmerMobile("9876543210");
        sc.setAnimalType("cow");
        sc.setSymptoms("fever");

        when(caseRepository.findById("CAS-9001")).thenReturn(Optional.of(sc));

        AdvisoryContext ctx = new AdvisoryContext();
        ctx.setCaseId("CAS-9001");
        ctx.setCallerMobile("9111111111"); // Unauthorized caller

        assertThrows(AccessDeniedException.class, () -> generationService.generateFarmerAdvisory(ctx));
    }

    @Test
    @DisplayName("23. Vet RBAC: Qualified vet receives differential diagnostic notes with Decision Support disclaimer")
    void testVetRbac() {
        SurveillanceCase sc = new SurveillanceCase();
        sc.setId("CAS-9002");
        sc.setFarmerMobile("9876543210");
        sc.setAnimalType("cow");
        sc.setSymptoms("mouth blisters, fever");
        sc.setSuspectedCondition("Foot and Mouth Disease");
        sc.setPriority("urgent");

        when(caseRepository.findById("CAS-9002")).thenReturn(Optional.of(sc));

        GeneratedAdvisoryDto adv = generationService.generateVetSummary("CAS-9002", "en", "9876543211");
        assertNotNull(adv);
        assertEquals("VET", adv.getRole());
        assertEquals(AdvisorySafetyValidator.MANDATORY_DISCLAIMER_VET, adv.getDisclaimer());
        assertTrue(adv.getTitle().contains("Clinical Differential"));
        assertNotNull(adv.getContent());
    }

    @Test
    @DisplayName("24. Officer RBAC: Officer receives district surveillance with illustrative spatial containment defaults")
    void testOfficerRbac() {
        AiRiskPredictionDto prediction = new AiRiskPredictionDto();
        prediction.setDistrict("Satara");
        prediction.setRiskScore(75);
        prediction.setRiskLevel("HIGH");

        when(riskIntelligenceService.getPredictionForDistrict("Satara")).thenReturn(prediction);

        GeneratedAdvisoryDto adv = generationService.generateOfficerAdvisory("Satara", "en");
        assertNotNull(adv);
        assertEquals("OFFICER", adv.getRole());
        assertEquals("Satara", adv.getDistrict());
        assertEquals(3.0, adv.getContainmentRadiusKm());
        assertEquals(10.0, adv.getSurveillanceRadiusKm());
        assertEquals(AdvisorySafetyValidator.MANDATORY_DISCLAIMER_OFFICER, adv.getDisclaimer());
        assertTrue(adv.getSummary().contains("does NOT confirm a biological disease outbreak"));
    }

    // ==========================================
    // 25-26. Fallback Resiliency
    // ==========================================
    @Test
    @DisplayName("25. Missing knowledge fallback: Safe non-prescriptive advisory returned when condition is unrecognized")
    void testMissingKnowledgeFallback() {
        AdvisoryContext ctx = new AdvisoryContext();
        ctx.setSpecies("horse");
        ctx.setSuspectedCondition("Unknown Exotic Condition XYZ");
        ctx.setLanguage("en");

        GeneratedAdvisoryDto adv = generationService.generateFarmerAdvisory(ctx);
        assertNotNull(adv);
        assertEquals("pashupulse-rag-v1.1", adv.getModelVersion());
        assertTrue(adv.getTitle().contains("General") || adv.getTitle().contains("Care") || adv.getTitle().contains("Protocol"));
        assertTrue(adv.getImmediateActions().stream().anyMatch(a -> a.toLowerCase().contains("isolate") || a.toLowerCase().contains("clean")));
        assertNotNull(adv.getDisclaimer());
    }

    @Test
    @DisplayName("26. Gemini unavailable fallback: Seamlessly falls back to local grounded provider")
    void testGeminiUnavailableFallback() {
        when(mockGeminiAiProvider.isAvailable()).thenReturn(true);
        when(mockGeminiAiProvider.generateFarmerAdvisory(any(), any()))
                .thenThrow(new RuntimeException("Gemini HTTP 503 Provider Unavailable"));

        AdvisoryGenerationService serviceWithGemini = new AdvisoryGenerationService(
                knowledgeRetriever,
                localProvider,
                mockGeminiAiProvider,
                safetyValidator,
                ragAdvisoryRepository,
                caseRepository,
                riskIntelligenceService,
                objectMapper
        );

        AdvisoryContext ctx = new AdvisoryContext();
        ctx.setSpecies("cow");
        ctx.setSuspectedCondition("Foot and Mouth Disease");
        ctx.setLanguage("en");

        GeneratedAdvisoryDto adv = serviceWithGemini.generateFarmerAdvisory(ctx);
        assertNotNull(adv);
        assertEquals("LOCAL_GROUNDED", adv.getProvider());
        assertEquals("pashupulse-rag-v1.1", adv.getModelVersion());
        assertEquals("FARMER", adv.getRole());
    }

    // ==========================================
    // 27-30. Safety Validation (Drugs, Dosages, Outbreak, Multilingual)
    // ==========================================
    @Test
    @DisplayName("27. Unsafe medication content blocked: Deny-list prescription antibiotics sanitized")
    void testUnsafeMedicationContentBlocked() {
        String unsafe = "Administer oxytetracycline and enrofloxacin immediately to cure the herd.";
        assertTrue(safetyValidator.containsProhibitedClaims(unsafe));

        String sanitized = safetyValidator.sanitizeText(unsafe, true);
        assertFalse(sanitized.toLowerCase().contains("oxytetracycline"));
        assertFalse(sanitized.toLowerCase().contains("enrofloxacin"));
        assertTrue(sanitized.contains("[Medication restricted - Consult Veterinarian]"));
        assertTrue(sanitized.contains(AdvisorySafetyValidator.SAFE_VET_REFERRAL));
    }

    @Test
    @DisplayName("28. Dosage content blocked: Specific dosages and injection schedules sanitized")
    void testDosageContentBlocked() {
        String unsafe = "Inject 10 ml twice daily injection intramuscularly or 500 mg bolus.";
        assertTrue(safetyValidator.containsProhibitedClaims(unsafe));

        String sanitized = safetyValidator.sanitizeText(unsafe, false);
        assertFalse(sanitized.contains("10 ml"));
        assertFalse(sanitized.contains("500 mg"));
        assertTrue(sanitized.contains("[Dosage determined by Veterinarian]"));
    }

    @Test
    @DisplayName("29. Unsupported outbreak claim blocked: Premature outbreak claims sanitized to surveillance signals")
    void testUnsupportedOutbreakClaimBlocked() {
        String unsafe = "Surveillance data confirms an outbreak in the district with 95% chance of outbreak.";
        assertTrue(safetyValidator.containsProhibitedClaims(unsafe));

        String sanitized = safetyValidator.sanitizeText(unsafe, true);
        assertFalse(sanitized.contains("confirms an outbreak"));
        assertTrue(sanitized.contains("elevated surveillance risk signal"));
        assertTrue(sanitized.contains(AdvisorySafetyValidator.SAFE_SURVEILLANCE_ALERT));
    }

    @Test
    @DisplayName("30. Multilingual safety validation: Marathi & Hindi drug transliterations and dosages neutralized")
    void testMultilingualSafetyValidation() {
        // Marathi restricted claim
        String unsafeMr = "जनावराला १० मिली ऑक्सिटेट्रासायक्लिन इंजेक्शन द्यावे व उद्रेक निश्चित झाला आहे.";
        assertTrue(safetyValidator.containsProhibitedClaims(unsafeMr));

        String sanitizedMr = safetyValidator.sanitizeText(unsafeMr, true);
        assertFalse(sanitizedMr.contains("ऑक्सिटेट्रासायक्लिन"));
        assertTrue(sanitizedMr.contains("[Medication restricted - Consult Veterinarian]"));

        // Hindi restricted claim
        String unsafeHi = "पशु को 20 मिली एन्रोफ्लोक्सासिन प्रतिदिन दें क्योंकि प्रकोप की पुष्टि हो गई है।";
        assertTrue(safetyValidator.containsProhibitedClaims(unsafeHi));

        String sanitizedHi = safetyValidator.sanitizeText(unsafeHi, true);
        assertFalse(sanitizedHi.contains("एन्रोफ्लोक्सासिन"));
        assertTrue(sanitizedHi.contains("[Medication restricted - Consult Veterinarian]"));
    }

    // ==========================================
    // 31-32. Versioning & Source Metadata
    // ==========================================
    @Test
    @DisplayName("31. Knowledge version present: Generated advisory contains model version pashupulse-rag-v1.1")
    void testKnowledgeVersionPresent() {
        AdvisoryContext ctx = new AdvisoryContext();
        ctx.setSpecies("cow");
        ctx.setSuspectedCondition("LSD");
        ctx.setLanguage("en");

        GeneratedAdvisoryDto adv = generationService.generateFarmerAdvisory(ctx);
        assertEquals("pashupulse-rag-v1.1", adv.getModelVersion());
    }

    @Test
    @DisplayName("32. Source metadata present where applicable: Verified DAHD/ICAR citations attached")
    void testSourceMetadataPresentWhereApplicable() {
        AdvisoryContext ctx = new AdvisoryContext();
        ctx.setSpecies("goat");
        ctx.setSuspectedCondition("PPR");
        ctx.setLanguage("en");

        GeneratedAdvisoryDto adv = generationService.generateFarmerAdvisory(ctx);
        assertNotNull(adv.getSources());
        assertFalse(adv.getSources().isEmpty());
        SourceReferenceDto source = adv.getSources().get(0);
        assertNotNull(source.getTitle());
        assertNotNull(source.getOrganization());
        assertTrue(source.getOrganization().contains("DAHD") || source.getOrganization().contains("ICAR"));
    }
}

