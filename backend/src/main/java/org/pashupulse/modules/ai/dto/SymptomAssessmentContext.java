package org.pashupulse.modules.ai.dto;

import java.util.ArrayList;
import java.util.List;

/**
 * Contextual clinical facts passed to the AI provider.
 * Explicitly excludes personal identifiable information (farmer name, phone number, exact GPS).
 */
public class SymptomAssessmentContext {

    private String species;
    private String breed;
    private String age;
    private String gender;
    private List<String> symptoms = new ArrayList<>();
    private String description;
    private String district;
    private String language = "en";
    private String vaccinationStatus;
    private String voiceNoteDuration;

    public SymptomAssessmentContext() {}

    public String getSpecies() {
        return species;
    }

    public void setSpecies(String species) {
        this.species = species;
    }

    public String getBreed() {
        return breed;
    }

    public void setBreed(String breed) {
        this.breed = breed;
    }

    public String getAge() {
        return age;
    }

    public void setAge(String age) {
        this.age = age;
    }

    public String getGender() {
        return gender;
    }

    public void setGender(String gender) {
        this.gender = gender;
    }

    public List<String> getSymptoms() {
        return symptoms;
    }

    public void setSymptoms(List<String> symptoms) {
        this.symptoms = symptoms != null ? symptoms : new ArrayList<>();
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getDistrict() {
        return district;
    }

    public void setDistrict(String district) {
        this.district = district;
    }

    public String getLanguage() {
        return language;
    }

    public void setLanguage(String language) {
        this.language = language;
    }

    public String getVaccinationStatus() {
        return vaccinationStatus;
    }

    public void setVaccinationStatus(String vaccinationStatus) {
        this.vaccinationStatus = vaccinationStatus;
    }

    public String getVoiceNoteDuration() {
        return voiceNoteDuration;
    }

    public void setVoiceNoteDuration(String voiceNoteDuration) {
        this.voiceNoteDuration = voiceNoteDuration;
    }
}

