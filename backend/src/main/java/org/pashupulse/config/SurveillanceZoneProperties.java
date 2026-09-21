package org.pashupulse.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

/**
 * Configuration properties for spatial surveillance and containment perimeters.
 *
 * NOTE: These perimeters represent illustrative, configurable planning defaults
 * rather than statutory or mandatory national distances. Final containment boundaries
 * must be verified and confirmed on-ground by authorized veterinary and district officers.
 */
@Configuration
@ConfigurationProperties(prefix = "pashupulse.surveillance")
public class SurveillanceZoneProperties {

    /**
     * Inner containment perimeter in kilometers.
     * Default illustrative value: 3.0 km.
     */
    private double defaultContainmentRadiusKm = 3.0;

    /**
     * Outer enhanced surveillance buffer perimeter in kilometers.
     * Default illustrative value: 10.0 km.
     */
    private double defaultSurveillanceRadiusKm = 10.0;

    /**
     * Declares whether the distances are statutory mandates or planning defaults.
     * Must remain false unless established by formal legal statute.
     */
    private boolean statutoryMandatory = false;

    /**
     * Descriptive label clarifying that zones are illustrative/configurable planning tools.
     */
    private String label = "Illustrative / Configurable Surveillance Zone";

    /**
     * Mandatory flag enforcing that physical field confirmation is required.
     */
    private boolean requiresFieldConfirmation = true;

    public SurveillanceZoneProperties() {
    }

    public double getDefaultContainmentRadiusKm() {
        return defaultContainmentRadiusKm;
    }

    public void setDefaultContainmentRadiusKm(double defaultContainmentRadiusKm) {
        this.defaultContainmentRadiusKm = defaultContainmentRadiusKm;
    }

    public double getDefaultSurveillanceRadiusKm() {
        return defaultSurveillanceRadiusKm;
    }

    public void setDefaultSurveillanceRadiusKm(double defaultSurveillanceRadiusKm) {
        this.defaultSurveillanceRadiusKm = defaultSurveillanceRadiusKm;
    }

    public boolean isStatutoryMandatory() {
        return statutoryMandatory;
    }

    public void setStatutoryMandatory(boolean statutoryMandatory) {
        this.statutoryMandatory = statutoryMandatory;
    }

    public String getLabel() {
        return label;
    }

    public void setLabel(String label) {
        this.label = label;
    }

    public boolean isRequiresFieldConfirmation() {
        return requiresFieldConfirmation;
    }

    public void setRequiresFieldConfirmation(boolean requiresFieldConfirmation) {
        this.requiresFieldConfirmation = requiresFieldConfirmation;
    }
}

