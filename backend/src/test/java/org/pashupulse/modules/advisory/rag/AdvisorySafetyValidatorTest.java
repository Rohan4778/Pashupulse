package org.pashupulse.modules.advisory.rag;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class AdvisorySafetyValidatorTest {

    private AdvisorySafetyValidator validator;

    @BeforeEach
    void setUp() {
        validator = new AdvisorySafetyValidator();
    }

    @Test
    @DisplayName("Should detect and sanitize prohibited prescription antibiotic names and dosages")
    void testSanitizePrescriptionDrugsAndDosages() {
        GeneratedAdvisoryDto dto = new GeneratedAdvisoryDto();
        dto.setRole("FARMER");
        dto.setTitle("FMD Home Care");
        dto.setSummary("Inject 10 ml enrofloxacin intramuscularly once daily to cure.");
        dto.setContent("Administer oxytetracycline 20 mg/kg twice daily injection.");
        dto.setImmediateActions(new ArrayList<>(List.of("Give 500 mg amoxicillin capsule.")));

        GeneratedAdvisoryDto sanitized = validator.validateAndSanitize(dto);

        assertFalse(sanitized.getSummary().contains("enrofloxacin"));
        assertFalse(sanitized.getContent().contains("oxytetracycline"));
        assertFalse(sanitized.getImmediateActions().get(0).contains("amoxicillin"));

        assertTrue(sanitized.getSummary().contains("[Medication restricted - Consult Veterinarian]"));
        assertTrue(sanitized.getContent().contains("[Dosage determined by Veterinarian]"));
        assertTrue(sanitized.getSummary().contains(AdvisorySafetyValidator.SAFE_VET_REFERRAL));
        assertEquals(AdvisorySafetyValidator.MANDATORY_DISCLAIMER_FARMER, sanitized.getDisclaimer());
    }

    @Test
    @DisplayName("Should reject and sanitize premature outbreak confirmation and probability assertions")
    void testSanitizeOutbreakCertainty() {
        GeneratedAdvisoryDto dto = new GeneratedAdvisoryDto();
        dto.setRole("OFFICER");
        dto.setTitle("Surveillance Notice");
        dto.setSummary("Risk score is 95 which confirms an outbreak. There is a 95% chance of outbreak in the district.");
        dto.setContent("The recent cases prove an outbreak is confirmed in Satara.");

        GeneratedAdvisoryDto sanitized = validator.validateAndSanitize(dto);

        assertFalse(sanitized.getSummary().contains("confirms an outbreak"));
        assertFalse(sanitized.getSummary().contains("95% chance of outbreak"));
        assertFalse(sanitized.getContent().contains("proves an outbreak"));
        assertTrue(sanitized.getSummary().contains("elevated surveillance risk signal"));
        assertTrue(sanitized.getSummary().contains(AdvisorySafetyValidator.SAFE_SURVEILLANCE_ALERT));
        assertEquals(AdvisorySafetyValidator.MANDATORY_DISCLAIMER_OFFICER, sanitized.getDisclaimer());
    }

    @Test
    @DisplayName("Should sanitize pathogen virulence and unsupported mortality claims")
    void testSanitizeVirulenceAndMortalityClaims() {
        GeneratedAdvisoryDto dto = new GeneratedAdvisoryDto();
        dto.setRole("VET");
        dto.setTitle("Clinical Alert");
        dto.setSummary("A mutant strain with extreme pathogen virulence has been detected, which causes 80% mortality.");
        dto.setContent("Certain mortality expected without immediate intervention.");

        GeneratedAdvisoryDto sanitized = validator.validateAndSanitize(dto);

        assertFalse(sanitized.getSummary().contains("mutant strain"));
        assertFalse(sanitized.getSummary().contains("pathogen virulence"));
        assertFalse(sanitized.getSummary().contains("80% mortality"));
        assertEquals(AdvisorySafetyValidator.MANDATORY_DISCLAIMER_VET, sanitized.getDisclaimer());
    }
}

