package org.pashupulse.modules.advisory.rag;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.pashupulse.config.SurveillanceZoneProperties;

import java.util.Collections;

import static org.junit.jupiter.api.Assertions.*;

class SurveillanceZoneConfigurationTest {

    private AdvisorySafetyValidator safetyValidator;
    private SurveillanceZoneProperties defaultProperties;
    private LocalGroundedAdvisoryProvider provider;

    @BeforeEach
    void setUp() {
        safetyValidator = new AdvisorySafetyValidator();
        defaultProperties = new SurveillanceZoneProperties();
        provider = new LocalGroundedAdvisoryProvider(safetyValidator, defaultProperties);
    }

    @Test
    @DisplayName("Should verify default surveillance properties are non-statutory planning defaults")
    void testDefaultSurveillanceProperties() {
        assertEquals(3.0, defaultProperties.getDefaultContainmentRadiusKm(), 0.001);
        assertEquals(10.0, defaultProperties.getDefaultSurveillanceRadiusKm(), 0.001);
        assertFalse(defaultProperties.isStatutoryMandatory(), "Surveillance zones must NOT be marked as statutory mandatory");
        assertTrue(defaultProperties.isRequiresFieldConfirmation(), "Physical field confirmation must be required");
        assertEquals("Illustrative / Configurable Surveillance Zone", defaultProperties.getLabel());
    }

    @Test
    @DisplayName("Should generate Officer advisory with default illustrative planning zones")
    void testDefaultOfficerAdvisoryGeneration() {
        AdvisoryContext context = new AdvisoryContext();
        context.setDistrict("Satara");
        context.setTargetRole("OFFICER");
        context.setRiskScore(75);

        GeneratedAdvisoryDto dto = provider.generateOfficerAdvisory(context, Collections.emptyList());

        assertNotNull(dto);
        assertEquals(3.0, dto.getContainmentRadiusKm());
        assertEquals(10.0, dto.getSurveillanceRadiusKm());
        assertTrue(dto.getZoneStatusNotice().contains("Illustrative / Configurable Surveillance Zone"));
        assertTrue(dto.getZoneStatusNotice().contains("Pending Field Delineation"));

        // Verify immediate actions explicitly label zones as illustrative/configurable planning defaults
        boolean hasIllustrativeAction = dto.getImmediateActions().stream()
                .anyMatch(a -> a.contains("Establish illustrative/configurable surveillance zones (planning defaults: 3 km inner containment perimeter and 10 km outer surveillance buffer zone"));
        assertTrue(hasIllustrativeAction, "Immediate action must explicitly identify distances as illustrative planning defaults");

        // Verify prevention actions mandate physical field confirmation by Veterinary Officer
        boolean hasConfirmationClause = dto.getPreventionActions().stream()
                .anyMatch(a -> a.contains("Surveillance zone perimeters are illustrative spatial planning tools and require physical verification and formal delineation by the District Veterinary Officer"));
        assertTrue(hasConfirmationClause, "Prevention action must mandate field veterinary confirmation");

        // Verify mandatory disclaimer
        assertEquals(AdvisorySafetyValidator.MANDATORY_DISCLAIMER_OFFICER, dto.getDisclaimer());
        assertTrue(dto.getDisclaimer().contains("illustrative planning defaults"));
        assertTrue(dto.getDisclaimer().contains("Statutory enforcement requires on-ground epidemiological delineation"));
    }

    @Test
    @DisplayName("Should respect customized configuration properties")
    void testCustomSurveillanceProperties() {
        SurveillanceZoneProperties customProperties = new SurveillanceZoneProperties();
        customProperties.setDefaultContainmentRadiusKm(5.0);
        customProperties.setDefaultSurveillanceRadiusKm(15.0);
        customProperties.setLabel("Custom District Containment Buffer");

        LocalGroundedAdvisoryProvider customProvider = new LocalGroundedAdvisoryProvider(safetyValidator, customProperties);

        AdvisoryContext context = new AdvisoryContext();
        context.setDistrict("Kolhapur");
        context.setTargetRole("OFFICER");
        context.setRiskScore(85);

        GeneratedAdvisoryDto dto = customProvider.generateOfficerAdvisory(context, Collections.emptyList());

        assertNotNull(dto);
        assertEquals(5.0, dto.getContainmentRadiusKm());
        assertEquals(15.0, dto.getSurveillanceRadiusKm());
        assertTrue(dto.getZoneStatusNotice().contains("Custom District Containment Buffer"));

        boolean hasCustomAction = dto.getImmediateActions().stream()
                .anyMatch(a -> a.contains("5 km inner containment perimeter and 15 km outer surveillance buffer zone"));
        assertTrue(hasCustomAction, "Generated action must use configured custom radii");
    }

    @Test
    @DisplayName("Should allow request-level dynamic override of surveillance radii")
    void testDynamicRequestLevelOverride() {
        AdvisoryContext context = new AdvisoryContext();
        context.setDistrict("Pune");
        context.setTargetRole("OFFICER");
        context.setRiskScore(65);
        context.setContainmentRadiusKm(2.5);
        context.setSurveillanceRadiusKm(8.0);

        GeneratedAdvisoryDto dto = provider.generateOfficerAdvisory(context, Collections.emptyList());

        assertNotNull(dto);
        assertEquals(2.5, dto.getContainmentRadiusKm());
        assertEquals(8.0, dto.getSurveillanceRadiusKm());

        boolean hasDynamicAction = dto.getImmediateActions().stream()
                .anyMatch(a -> a.contains("2.5 km inner containment perimeter and 8 km outer surveillance buffer zone"));
        assertTrue(hasDynamicAction, "Generated action must use request-level dynamic radii");
    }

    @Test
    @DisplayName("Should not invent or imply statutory DAHD authority for distance numbers")
    void testNoFalseStatutoryAuthorityClaim() {
        AdvisoryContext context = new AdvisoryContext();
        context.setDistrict("Sangli");
        context.setTargetRole("OFFICER");
        context.setRiskScore(90);

        GeneratedAdvisoryDto dto = provider.generateOfficerAdvisory(context, Collections.emptyList());

        for (String action : dto.getImmediateActions()) {
            assertFalse(action.contains("statutory requirement"), "Must not claim statutory requirement for distances");
            assertFalse(action.contains("mandatory DAHD distance"), "Must not claim DAHD mandatory distance");
        }
        for (String action : dto.getPreventionActions()) {
            assertFalse(action.contains("statutory requirement"), "Must not claim statutory requirement for distances");
        }
    }
}

