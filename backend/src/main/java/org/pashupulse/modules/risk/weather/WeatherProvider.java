package org.pashupulse.modules.risk.weather;

public interface WeatherProvider {
    WeatherData getCurrentWeather(String district, double latitude, double longitude);
    WeatherData getHistoricalWeather(String district, int pastDays);
}

