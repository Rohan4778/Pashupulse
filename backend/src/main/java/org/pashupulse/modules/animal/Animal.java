package org.pashupulse.modules.animal;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "animals")
public class Animal {

    @Id
    private String id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String type; // cow, buffalo, goat, sheep, poultry, other

    @Column(name = "animal_category")
    private String animalCategory;

    @Column(name = "custom_animal_name")
    private String customAnimalName;

    @Column(nullable = false)
    private String breed;

    @Column(nullable = false)
    private String gender; // male, female

    @Column(name = "age_text", nullable = false)
    private String age;

    @Column(name = "tag_id", unique = true)
    private String tagId;

    @Column(name = "photo_url", length = 500, nullable = false)
    private String photoUrl;

    @Column(nullable = false)
    private String village;

    @Column(name = "owner_name", nullable = false)
    private String ownerName;

    @Column(name = "owner_mobile", nullable = false)
    private String ownerMobile;

    @Column(name = "health_status", nullable = false)
    private String healthStatus = "healthy"; // healthy, sick, under_observation, recovered

    @Column(name = "registered_date", nullable = false)
    private LocalDate registeredDate = LocalDate.now();

    @Column(name = "farm_id")
    private java.util.UUID farmId;

    @Column(name = "farmer_id")
    private java.util.UUID farmerId;

    public Animal() {}

    public java.util.UUID getFarmId() { return farmId; }
    public void setFarmId(java.util.UUID farmId) { this.farmId = farmId; }

    public java.util.UUID getFarmerId() { return farmerId; }
    public void setFarmerId(java.util.UUID farmerId) { this.farmerId = farmerId; }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public String getAnimalCategory() { return animalCategory; }
    public void setAnimalCategory(String animalCategory) { this.animalCategory = animalCategory; }

    public String getCustomAnimalName() { return customAnimalName; }
    public void setCustomAnimalName(String customAnimalName) { this.customAnimalName = customAnimalName; }

    public String getBreed() { return breed; }
    public void setBreed(String breed) { this.breed = breed; }

    public String getGender() { return gender; }
    public void setGender(String gender) { this.gender = gender; }

    public String getAge() { return age; }
    public void setAge(String age) { this.age = age; }

    public String getTagId() { return tagId; }
    public void setTagId(String tagId) { this.tagId = tagId; }

    public String getPhotoUrl() { return photoUrl; }
    public void setPhotoUrl(String photoUrl) { this.photoUrl = photoUrl; }

    public String getVillage() { return village; }
    public void setVillage(String village) { this.village = village; }

    public String getOwnerName() { return ownerName; }
    public void setOwnerName(String ownerName) { this.ownerName = ownerName; }

    public String getOwnerMobile() { return ownerMobile; }
    public void setOwnerMobile(String ownerMobile) { this.ownerMobile = ownerMobile; }

    public String getHealthStatus() { return healthStatus; }
    public void setHealthStatus(String healthStatus) { this.healthStatus = healthStatus; }

    public LocalDate getRegisteredDate() { return registeredDate; }
    public void setRegisteredDate(LocalDate registeredDate) { this.registeredDate = registeredDate; }
}

