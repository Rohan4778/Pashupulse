package org.pashupulse.modules.animal;

import jakarta.validation.constraints.NotBlank;

public class AnimalRegisterRequest {

    @NotBlank(message = "Animal name is required")
    private String name;

    @NotBlank(message = "Animal type is required")
    private String type;

    private String animalCategory;
    private String customAnimalName;

    @NotBlank(message = "Breed is required")
    private String breed;

    @NotBlank(message = "Gender is required")
    private String gender;

    @NotBlank(message = "Age is required")
    private String age;

    private String tagId;

    @NotBlank(message = "Photo URL is required")
    private String photoUrl;

    private String village;
    private String ownerName;
    private String ownerMobile;
    private java.util.UUID farmId;

    public AnimalRegisterRequest() {}

    public java.util.UUID getFarmId() { return farmId; }
    public void setFarmId(java.util.UUID farmId) { this.farmId = farmId; }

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
}

