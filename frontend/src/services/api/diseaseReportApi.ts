import { apiClient, ApiResponse } from './apiClient';
import { ENDPOINTS } from './endpoints';
import { TriageEvaluation, SymptomReport } from '../../modules/farmer/types/farmer.types';

export interface SubmitDiseaseReportPayload {
  animalId: string;
  symptoms: string[];
  description: string;
  photoUrl?: string;
  voiceNoteDuration?: string;
  latitude?: number;
  longitude?: number;
}

export const diseaseReportApi = {
  submitReport: async (payload: SubmitDiseaseReportPayload): Promise<ApiResponse<TriageEvaluation>> => {
    return apiClient.post<TriageEvaluation>(ENDPOINTS.DISEASE_REPORTS.SUBMIT, payload);
  },

  getReports: async (): Promise<ApiResponse<SymptomReport[]>> => {
    return apiClient.get<SymptomReport[]>(ENDPOINTS.DISEASE_REPORTS.LIST);
  },
};

