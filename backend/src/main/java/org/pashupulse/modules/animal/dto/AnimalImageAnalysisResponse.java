package org.pashupulse.modules.animal.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import java.util.ArrayList;
import java.util.List;

@JsonInclude(JsonInclude.Include.NON_NULL)
public class AnimalImageAnalysisResponse {

    private String species;
    private String possibleBreed;
    private String breedConfidence; // "LOW", "MODERATE", "HIGH", "UNKNOWN"
    private List<String> visibleObservations = new ArrayList<>();
    private String imageQuality; // "POOR", "FAIR", "GOOD"
    private boolean animalVisible;
    private boolean suitableForIdentification;
    private List<String> limitations = new ArrayList<>();
    private String disclaimer = "Preliminary AI observation — verify with a veterinarian.";

    public AnimalImageAnalysisResponse() {}

    public AnimalImageAnalysisResponse(String species, String possibleBreed, String breedConfidence,
                                      List<String> visibleObservations, String imageQuality,
                                      boolean animalVisible, boolean suitableForIdentification,
                                      List<String> limitations) {
        this.species = species;
        this.possibleBreed = possibleBreed;
        this.breedConfidence = breedConfidence;
        this.visibleObservations = visibleObservations != null ? visibleObservations : new ArrayList<>();
        this.imageQuality = imageQuality;
        this.animalVisible = animalVisible;
        this.suitableForIdentification = suitableForIdentification;
        this.limitations = limitations != null ? limitations : new ArrayList<>();
        this.disclaimer = "Preliminary AI observation — verify with a veterinarian.";
    }

    public String getSpecies() {
        return species;
    }

    public void setSpecies(String species) {
        this.species = species;
    }

    public String getPossibleBreed() {
        return possibleBreed;
    }

    public void setPossibleBreed(String possibleBreed) {
        this.possibleBreed = possibleBreed;
    }

    public String getBreedConfidence() {
        return breedConfidence;
    }

    public void setBreedConfidence(String breedConfidence) {
        this.breedConfidence = breedConfidence;
    }

    public List<String> getVisibleObservations() {
        return visibleObservations;
    }

    public void setVisibleObservations(List<String> visibleObservations) {
        this.visibleObservations = visibleObservations != null ? visibleObservations : new ArrayList<>();
    }

    public String getImageQuality() {
        return imageQuality;
    }

    public void setImageQuality(String imageQuality) {
        this.imageQuality = imageQuality;
    }

    public boolean isAnimalVisible() {
        return animalVisible;
    }

    public void setAnimalVisible(boolean animalVisible) {
        this.animalVisible = animalVisible;
    }

    public boolean isSuitableForIdentification() {
        return suitableForIdentification;
    }

    public void setSuitableForIdentification(boolean suitableForIdentification) {
        this.suitableForIdentification = suitableForIdentification;
    }

    public List<String> getLimitations() {
        return limitations;
    }

    public void setLimitations(List<String> limitations) {
        this.limitations = limitations != null ? limitations : new ArrayList<>();
    }

    public String getDisclaimer() {
        return disclaimer;
    }

    public void setDisclaimer(String disclaimer) {
        this.disclaimer = disclaimer;
    }
}
