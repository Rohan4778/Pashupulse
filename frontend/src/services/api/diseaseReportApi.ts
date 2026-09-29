import { apiClient, ApiResponse } from './apiClient';
import { ENDPOINTS } from './endpoints';
import { TriageEvaluation, SymptomReport } from '../../modules/farmer/types/farmer.types';


export interface LocationPayload {
  latitude: number;
  longitude: number;
  accuracyMeters?: number;
}

export interface WeatherContextPayload {
  temperatureC: number;
  humidityPercent: number;
  rainfallMm: number;
  windSpeedKmh: number;
  condition: string;
  observedAt: string;
  source: string;
  unavailable?: boolean;
}

export interface SubmitDiseaseReportPayload {
  animalId: string;
  symptoms: string[];
  description: string;
  photoUrl?: string;
  voiceNoteDuration?: string;
  latitude?: number;
  longitude?: number;
  locationAccuracyMeters?: number;
  location?: LocationPayload;
  weatherContext?: WeatherContextPayload;
  weatherUnavailable?: boolean;
  clientReportId?: string;
}

export const diseaseReportApi = {
  submitReport: async (payload: SubmitDiseaseReportPayload): Promise<ApiResponse<TriageEvaluation>> => {
    return apiClient.post<TriageEvaluation>(ENDPOINTS.DISEASE_REPORTS.SUBMIT, payload);
  },

  getReports: async (): Promise<ApiResponse<SymptomReport[]>> => {
    return apiClient.get<SymptomReport[]>(ENDPOINTS.DISEASE_REPORTS.LIST);
  },
};
