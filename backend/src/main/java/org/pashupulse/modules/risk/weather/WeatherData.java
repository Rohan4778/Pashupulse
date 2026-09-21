package org.pashupulse.modules.risk.weather;

public class WeatherData {
    private String district;
    private double temperatureCelsius;
    private double relativeHumidityPercent;
    private double rainfallMm;
    private int vectorProliferationIndex; // 0 - 100
    private String weatherRiskLevel; // Low, Moderate, High, Severe
    private String weatherDataSource; // LIVE, FALLBACK, UNAVAILABLE
    private String observationTime;
    private String details;

    public WeatherData() {}

    public WeatherData(String district, double temperatureCelsius, double relativeHumidityPercent,
                       double rainfallMm, int vectorProliferationIndex, String weatherRiskLevel,
                       String weatherDataSource, String observationTime, String details) {
        this.district = district;
        this.temperatureCelsius = temperatureCelsius;
        this.relativeHumidityPercent = relativeHumidityPercent;
        this.rainfallMm = rainfallMm;
        this.vectorProliferationIndex = vectorProliferationIndex;
        this.weatherRiskLevel = weatherRiskLevel;
        this.weatherDataSource = weatherDataSource;
        this.observationTime = observationTime;
        this.details = details;
    }

    public String getDistrict() { return district; }
    public void setDistrict(String district) { this.district = district; }

    public double getTemperatureCelsius() { return temperatureCelsius; }
    public void setTemperatureCelsius(double temperatureCelsius) { this.temperatureCelsius = temperatureCelsius; }

    public double getRelativeHumidityPercent() { return relativeHumidityPercent; }
    public void setRelativeHumidityPercent(double relativeHumidityPercent) { this.relativeHumidityPercent = relativeHumidityPercent; }

    public double getRainfallMm() { return rainfallMm; }
    public void setRainfallMm(double rainfallMm) { this.rainfallMm = rainfallMm; }

    public int getVectorProliferationIndex() { return vectorProliferationIndex; }
    public void setVectorProliferationIndex(int vectorProliferationIndex) { this.vectorProliferationIndex = vectorProliferationIndex; }

    public String getWeatherRiskLevel() { return weatherRiskLevel; }
    public void setWeatherRiskLevel(String weatherRiskLevel) { this.weatherRiskLevel = weatherRiskLevel; }

    public String getWeatherDataSource() { return weatherDataSource; }
    public void setWeatherDataSource(String weatherDataSource) { this.weatherDataSource = weatherDataSource; }

    public String getObservationTime() { return observationTime; }
    public void setObservationTime(String observationTime) { this.observationTime = observationTime; }

    public String getDetails() { return details; }
    public void setDetails(String details) { this.details = details; }
}

