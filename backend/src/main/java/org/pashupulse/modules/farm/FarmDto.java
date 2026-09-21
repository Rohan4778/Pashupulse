package org.pashupulse.modules.farm;

import java.time.Instant;
import java.util.UUID;

public class FarmDto {

    private UUID id;
    private UUID farmerId;
    private String farmName;
    private String village;
    private String taluka;
    private String district;
    private Double latitude;
    private Double longitude;
    private Integer biosecurityScore;
    private Instant createdAt;

    public FarmDto() {}

    public static FarmDto fromEntity(Farm farm) {
        if (farm == null) return null;
        FarmDto dto = new FarmDto();
        dto.setId(farm.getId());
        dto.setFarmerId(farm.getFarmerId());
        dto.setFarmName(farm.getFarmName());
        dto.setVillage(farm.getVillage());
        dto.setTaluka(farm.getTaluka());
        dto.setDistrict(farm.getDistrict());
        dto.setLatitude(farm.getLatitude());
        dto.setLongitude(farm.getLongitude());
        dto.setBiosecurityScore(farm.getBiosecurityScore());
        dto.setCreatedAt(farm.getCreatedAt());
        return dto;
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public UUID getFarmerId() { return farmerId; }
    public void setFarmerId(UUID farmerId) { this.farmerId = farmerId; }

    public String getFarmName() { return farmName; }
    public void setFarmName(String farmName) { this.farmName = farmName; }

    public String getVillage() { return village; }
    public void setVillage(String village) { this.village = village; }

    public String getTaluka() { return taluka; }
    public void setTaluka(String taluka) { this.taluka = taluka; }

    public String getDistrict() { return district; }
    public void setDistrict(String district) { this.district = district; }

    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }

    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }

    public Integer getBiosecurityScore() { return biosecurityScore; }
    public void setBiosecurityScore(Integer biosecurityScore) { this.biosecurityScore = biosecurityScore; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}

