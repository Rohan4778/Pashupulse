import { apiClient } from './apiClient';
import { ENDPOINTS } from './endpoints';

export interface WeatherData {
  temperatureC: number;
  humidityPercent: number;
  rainfallMm: number;
  windSpeedKmh: number;
  condition: string;
  observedAt: string;
  source: string;
  unavailable?: boolean;
}

export const weatherApi = {
  getCurrentWeather: async (latitude: number, longitude: number): Promise<WeatherData> => {
    const url = `${ENDPOINTS.WEATHER.CURRENT}?latitude=${encodeURIComponent(latitude)}&longitude=${encodeURIComponent(longitude)}`;
    const res = await apiClient.get<WeatherData>(url);
    if (!res.success || !res.data) {
      throw new Error(res.message || 'Failed to retrieve live weather data.');
    }
    return res.data;
  },
};
