package org.pashupulse.modules.risk;

import java.util.List;

public class DistrictRiskZone {

    private String id; // e.g. "satara"
    private String district; // "Satara"
    private String riskLevel; // low, medium, high
    private int riskScore; // 0 - 100
    private int activeCasesCount;
    private String dominantDisease;
    private List<String> hotspotVillages;
    private String quarantineStatus; // Active, Under Watch, Normal
    private String lastUpdated;
    private String ringVaccinationStatus;
    private double latitude;
    private double longitude;
    private double containmentRadiusKm;

    public DistrictRiskZone() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getDistrict() { return district; }
    public void setDistrict(String district) { this.district = district; }

    public String getRiskLevel() { return riskLevel; }
    public void setRiskLevel(String riskLevel) { this.riskLevel = riskLevel; }

    public int getRiskScore() { return riskScore; }
    public void setRiskScore(int riskScore) { this.riskScore = riskScore; }

    public int getActiveCasesCount() { return activeCasesCount; }
    public void setActiveCasesCount(int activeCasesCount) { this.activeCasesCount = activeCasesCount; }

    public String getDominantDisease() { return dominantDisease; }
    public void setDominantDisease(String dominantDisease) { this.dominantDisease = dominantDisease; }

    public List<String> getHotspotVillages() { return hotspotVillages; }
    public void setHotspotVillages(List<String> hotspotVillages) { this.hotspotVillages = hotspotVillages; }

    public String getQuarantineStatus() { return quarantineStatus; }
    public void setQuarantineStatus(String quarantineStatus) { this.quarantineStatus = quarantineStatus; }

    public String getLastUpdated() { return lastUpdated; }
    public void setLastUpdated(String lastUpdated) { this.lastUpdated = lastUpdated; }

    public String getRingVaccinationStatus() { return ringVaccinationStatus; }
    public void setRingVaccinationStatus(String ringVaccinationStatus) { this.ringVaccinationStatus = ringVaccinationStatus; }

    public double getLatitude() { return latitude; }
    public void setLatitude(double latitude) { this.latitude = latitude; }

    public double getLongitude() { return longitude; }
    public void setLongitude(double longitude) { this.longitude = longitude; }

    public double getContainmentRadiusKm() { return containmentRadiusKm; }
    public void setContainmentRadiusKm(double containmentRadiusKm) { this.containmentRadiusKm = containmentRadiusKm; }
}

