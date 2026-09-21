import { apiClient, ApiResponse } from './apiClient';
import { ENDPOINTS } from './endpoints';

export interface SyncDiseaseReportPayload {
  clientReportId: string;
  animalId: string;
  symptoms: string[];
  description: string;
  photoUrl?: string;
  voiceNoteDuration?: string;
  latitude?: number;
  longitude?: number;
}

export interface SyncReportResponseData {
  status: 'SYNCED' | 'ALREADY_EXISTS' | 'REJECTED';
  clientReportId: string;
  reportId?: string;
  caseNumber?: string;
  caseId?: string;
  animalId?: string;
  riskScore?: number;
  riskLevel?: string;
  priority?: string;
  assignedDoctor?: string;
  suspectedCondition?: string;
  message?: string;
  triageDetails?: {
    riskScore: number;
    riskLevel: string;
    priority: string;
    suspectedCondition: string;
    conditionLikelihood?: string;
    recommendations?: string[];
    immediateActions?: string[];
  };
}

export const syncApi = {
  syncDiseaseReport: async (payload: SyncDiseaseReportPayload): Promise<ApiResponse<SyncReportResponseData>> => {
    return apiClient.post<SyncReportResponseData>(ENDPOINTS.SYNC.DISEASE_REPORTS, payload);
  },

  getSyncStatus: async (clientReportId: string): Promise<ApiResponse<SyncReportResponseData>> => {
    return apiClient.get<SyncReportResponseData>(ENDPOINTS.SYNC.STATUS(clientReportId));
  },
};

