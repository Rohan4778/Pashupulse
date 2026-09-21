package org.pashupulse.modules.triage;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.Collections;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Verification test suite for DeterministicTriageEngine covering all 12 syndromic scenarios:
 * 1. Cattle + Fever + Mouth blisters → FMD
 * 2. Buffalo + Fever + Lameness → FMD
 * 3. Cattle + Skin nodules + Fever → LSD
 * 4. Buffalo + Cutaneous nodules + Anorexia → LSD
 * 5. Goat + Lips/muzzle scabs → Orf (with Zoonotic Warning)
 * 6. Sheep + Scabs + Anorexia → Orf (with Zoonotic Warning)
 * 7. Goat + Fever + Diarrhea → PPR
 * 8. Sheep + Fever + Cough → PPR
 * 9. Cattle + Lameness → Foot Rot
 * 10. Buffalo + Interdigital pain → Foot Rot
 * 11. Unspecified febrile malaise → Malaise
 * 12. Mild non-febrile malaise → Malaise
 */
class DeterministicTriageEngineTest {

    private DeterministicTriageEngine triageEngine;

    @BeforeEach
    void setUp() {
        triageEngine = new DeterministicTriageEngine();
    }

    @Test
    @DisplayName("Scenario 1: Cattle with fever and mouth blisters should triage to FMD with CRITICAL priority")
    void testCattleFmdClassicPresentation() {
        TriageResultDto result = triageEngine.evaluate(
                "cow",
                List.of("fever"),
                "Severe drooling, frothy saliva, and blisters on dental pad"
        );

        assertEquals("critical", result.getPriority());
        assertEquals("CRITICAL", result.getRiskLevel());
        assertTrue(result.getRiskScore() >= 92);

        SuspectedConditionDto fmd = result.getSuspectedConditions().stream()
                .filter(c -> c.getCondition().contains("Foot and Mouth Disease"))
                .findFirst()
                .orElse(null);
        assertNotNull(fmd, "Foot and Mouth Disease must be suspected");
        assertEquals("High", fmd.getLikelihood());
        assertNotNull(fmd.getReason(), "Diagnostic explanation/reason must be provided");
        assertTrue(fmd.getReason().contains("Pyrexia accompanied by oral vesicular lesions"));

        assertFalse(result.getRecommendedChecks().isEmpty(), "Recommended checks must not be empty");
        assertFalse(result.getSuggestedActions().isEmpty(), "Suggested actions must not be empty");
        assertNull(result.getZoonoticWarning(), "FMD is not typically zoonotic to humans");
    }

    @Test
    @DisplayName("Scenario 2: Buffalo with fever and lameness should triage to FMD")
    void testBuffaloFmdWithLameness() {
        TriageResultDto result = triageEngine.evaluate(
                "buffalo",
                List.of("fever", "difficultyWalking"),
                "High body temperature and limping on right hind hoof"
        );

        assertEquals("critical", result.getPriority());
        assertEquals("CRITICAL", result.getRiskLevel());
        assertTrue(result.getRiskScore() >= 92);

        SuspectedConditionDto fmd = result.getSuspectedConditions().stream()
                .filter(c -> c.getCondition().contains("Foot and Mouth Disease"))
                .findFirst()
                .orElse(null);
        assertNotNull(fmd);
        assertNotNull(fmd.getReason());
        assertFalse(fmd.getReason().isBlank());
    }

    @Test
    @DisplayName("Scenario 3: Cattle with skin nodules and fever should triage to LSD with URGENT priority")
    void testCattleLsdWithSkinNodulesAndFever() {
        TriageResultDto result = triageEngine.evaluate(
                "cow",
                List.of("fever", "skinProblem"),
                "Circumscribed skin lumps and nodules covering neck and dewlap"
        );

        assertEquals("urgent", result.getPriority());
        assertEquals("HIGH", result.getRiskLevel());
        assertEquals(88, result.getRiskScore());

        SuspectedConditionDto lsd = result.getSuspectedConditions().stream()
                .filter(c -> c.getCondition().contains("Lumpy Skin Disease"))
                .findFirst()
                .orElse(null);
        assertNotNull(lsd, "Lumpy Skin Disease must be suspected");
        assertEquals("High", lsd.getLikelihood());
        assertNotNull(lsd.getReason(), "Diagnostic reason must be present");
        assertTrue(lsd.getReason().contains("Cutaneous circumscribed nodular eruptions"));
    }

    @Test
    @DisplayName("Scenario 4: Buffalo with cutaneous nodules and anorexia should triage to LSD")
    void testBuffaloLsdWithNodulesAndAnorexia() {
        TriageResultDto result = triageEngine.evaluate(
                "buffalo",
                List.of("skinProblem", "notEating"),
                "Multiple cutaneous nodules, animal refusing dry fodder"
        );

        assertEquals("urgent", result.getPriority());
        assertEquals("HIGH", result.getRiskLevel());
        assertEquals(88, result.getRiskScore());

        SuspectedConditionDto lsd = result.getSuspectedConditions().stream()
                .filter(c -> c.getCondition().contains("Lumpy Skin Disease"))
                .findFirst()
                .orElse(null);
        assertNotNull(lsd);
        assertNotNull(lsd.getReason());
    }

    @Test
    @DisplayName("Scenario 5: Goat with lips/muzzle scabs should triage to Orf with zoonotic warning")
    void testGoatOrfWithMouthScabs() {
        TriageResultDto result = triageEngine.evaluate(
                "goat",
                List.of("skinProblem"),
                "Crusty proliferative scabs and papules around lips and mouth"
        );

        assertEquals("urgent", result.getPriority());
        assertEquals("MEDIUM", result.getRiskLevel());
        assertEquals(75, result.getRiskScore());

        SuspectedConditionDto orf = result.getSuspectedConditions().stream()
                .filter(c -> c.getCondition().contains("Contagious Ecthyma (Orf"))
                .findFirst()
                .orElse(null);
        assertNotNull(orf, "Orf must be suspected");
        assertEquals("High", orf.getLikelihood());
        assertNotNull(orf.getReason());
        assertTrue(orf.getReason().contains("Crusty papules and proliferative scabs"));

        assertNotNull(result.getZoonoticWarning(), "Orf must trigger zoonotic health warning");
        assertTrue(result.getZoonoticWarning().toLowerCase().contains("zoonotic"));
    }

    @Test
    @DisplayName("Scenario 6: Sheep with proliferative scabs and anorexia should triage to Orf")
    void testSheepOrfWithAnorexia() {
        TriageResultDto result = triageEngine.evaluate(
                "sheep",
                List.of("skinProblem", "notEating"),
                "Severe scabs around muzzle, animal unable to graze"
        );

        assertEquals("urgent", result.getPriority());
        assertEquals("MEDIUM", result.getRiskLevel());
        assertEquals(75, result.getRiskScore());

        SuspectedConditionDto orf = result.getSuspectedConditions().stream()
                .filter(c -> c.getCondition().contains("Contagious Ecthyma (Orf"))
                .findFirst()
                .orElse(null);
        assertNotNull(orf);
        assertNotNull(orf.getReason());
        assertNotNull(result.getZoonoticWarning());
        assertTrue(result.getZoonoticWarning().toLowerCase().contains("zoonotic"));
    }

    @Test
    @DisplayName("Scenario 7: Goat with fever and foul diarrhea should triage to PPR")
    void testGoatPprWithFeverAndDiarrhea() {
        TriageResultDto result = triageEngine.evaluate(
                "goat",
                List.of("fever", "diarrhea"),
                "High temperature and profuse diarrhea with depression"
        );

        assertEquals("urgent", result.getPriority());
        assertEquals("HIGH", result.getRiskLevel());
        assertEquals(86, result.getRiskScore());

        SuspectedConditionDto ppr = result.getSuspectedConditions().stream()
                .filter(c -> c.getCondition().contains("Peste des Petits Ruminants"))
                .findFirst()
                .orElse(null);
        assertNotNull(ppr, "PPR must be suspected");
        assertEquals("Moderate", ppr.getLikelihood());
        assertNotNull(ppr.getReason());
        assertTrue(ppr.getReason().contains("Pyrexia with catarrhal discharge"));
    }

    @Test
    @DisplayName("Scenario 8: Sheep with fever and respiratory distress should triage to PPR")
    void testSheepPprWithFeverAndRespiratory() {
        TriageResultDto result = triageEngine.evaluate(
                "sheep",
                List.of("fever", "cough"),
                "Labored breathing and catarrhal nasal discharge"
        );

        assertEquals("urgent", result.getPriority());
        assertEquals("HIGH", result.getRiskLevel());
        assertEquals(86, result.getRiskScore());

        SuspectedConditionDto ppr = result.getSuspectedConditions().stream()
                .filter(c -> c.getCondition().contains("Peste des Petits Ruminants"))
                .findFirst()
                .orElse(null);
        assertNotNull(ppr);
        assertNotNull(ppr.getReason());
    }

    @Test
    @DisplayName("Scenario 9: Cattle with lameness only without fever should triage to Foot Rot / Sole injury")
    void testCowFootRotLamenessWithoutFever() {
        TriageResultDto result = triageEngine.evaluate(
                "cow",
                List.of("difficultyWalking"),
                "Limping on left front hoof after walking in mud"
        );

        assertEquals("routine", result.getPriority());
        assertEquals("MEDIUM", result.getRiskLevel());
        assertEquals(55, result.getRiskScore());

        SuspectedConditionDto footRot = result.getSuspectedConditions().stream()
                .filter(c -> c.getCondition().contains("Foot Rot"))
                .findFirst()
                .orElse(null);
        assertNotNull(footRot, "Foot Rot / Sole Injury must be suspected");
        assertEquals("Moderate", footRot.getLikelihood());
        assertNotNull(footRot.getReason());
        assertTrue(footRot.getReason().contains("Localized digital pain and inflammation"));
    }

    @Test
    @DisplayName("Scenario 10: Buffalo with interdigital pain without fever should triage to Foot Rot")
    void testBuffaloSoleInjuryWithoutFever() {
        TriageResultDto result = triageEngine.evaluate(
                "buffalo",
                List.of("difficultyWalking"),
                "Interdigital cleft pain after gravel walk"
        );

        assertEquals("routine", result.getPriority());
        assertEquals("MEDIUM", result.getRiskLevel());
        assertEquals(55, result.getRiskScore());

        SuspectedConditionDto footRot = result.getSuspectedConditions().stream()
                .filter(c -> c.getCondition().contains("Foot Rot"))
                .findFirst()
                .orElse(null);
        assertNotNull(footRot);
        assertNotNull(footRot.getReason());
    }

    @Test
    @DisplayName("Scenario 11: Unspecified illness with fever should triage to Malaise with URGENT priority")
    void testUnspecifiedMalaiseWithFever() {
        TriageResultDto result = triageEngine.evaluate(
                "cow",
                List.of("fever"),
                "Dull and lethargic, mild temperature elevation"
        );

        assertEquals("urgent", result.getPriority());
        assertEquals("MEDIUM", result.getRiskLevel());
        assertEquals(60, result.getRiskScore());

        SuspectedConditionDto malaise = result.getSuspectedConditions().stream()
                .filter(c -> c.getCondition().contains("Unspecified"))
                .findFirst()
                .orElse(null);
        assertNotNull(malaise, "Unspecified malaise must be suspected");
        assertNotNull(malaise.getReason());
    }

    @Test
    @DisplayName("Scenario 12: Mild non-febrile malaise should triage to routine baseline check")
    void testMildGeneralMalaiseWithoutFever() {
        TriageResultDto result = triageEngine.evaluate(
                "cow",
                Collections.emptyList(),
                "Slightly off feed today, otherwise normal vitals"
        );

        assertEquals("routine", result.getPriority());
        assertEquals("LOW", result.getRiskLevel());
        assertEquals(40, result.getRiskScore());

        SuspectedConditionDto malaise = result.getSuspectedConditions().stream()
                .filter(c -> c.getCondition().contains("Unspecified"))
                .findFirst()
                .orElse(null);
        assertNotNull(malaise, "Unspecified malaise must be suspected");
        assertNotNull(malaise.getReason());
    }
}
