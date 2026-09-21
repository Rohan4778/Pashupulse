import { apiClient, ApiResponse } from './apiClient';
import { ENDPOINTS } from './endpoints';

export interface SourceReference {
  title: string;
  organization: string;
  citation: string;
  url?: string;
  confidence?: string;
}

export interface GeneratedAdvisory {
  id: string;
  caseId?: string;
  district?: string;
  role: 'FARMER' | 'VET' | 'OFFICER';
  language: string;
  title: string;
  summary: string;
  content: string;
  immediateActions: string[];
  preventionActions: string[];
  escalationMessage?: string;
  riskLevel: string;
  generationMode: string;
  provider: string;
  modelVersion: string;
  evidenceCount: number;
  containmentRadiusKm?: number;
  surveillanceRadiusKm?: number;
  zoneStatusNotice?: string;
  sources: SourceReference[];
  disclaimer: string;
  createdAt: string;
}

export interface FarmerAdvisoryPayload {
  caseId?: string;
  animalId?: string;
  species?: string;
  symptoms?: string[];
  description?: string;
  suspectedCondition?: string;
  district?: string;
  language?: string;
}

export interface KnowledgeChunkResponse {
  id: string;
  conditionKey: string;
  conditionName: string;
  targetSpecies: string[];
  targetRole: string;
  language: string;
  title: string;
  summary: string;
  immediateActions: string[];
  preventionActions: string[];
  escalationGuidelines: string;
  clinicalNotes: string;
  citations: SourceReference[];
}

export const advisoryIntelligenceApi = {
  generateFarmerAdvisory: async (payload: FarmerAdvisoryPayload): Promise<ApiResponse<GeneratedAdvisory>> => {
    return apiClient.post<GeneratedAdvisory>(ENDPOINTS.ADVISORY_INTELLIGENCE.FARMER, payload);
  },

  generateVetSummary: async (caseId: string, language: string = 'en'): Promise<ApiResponse<GeneratedAdvisory>> => {
    return apiClient.post<GeneratedAdvisory>(ENDPOINTS.ADVISORY_INTELLIGENCE.VET, { caseId, language });
  },

  generateOfficerAdvisory: async (
    district: string,
    language: string = 'en',
    containmentRadiusKm?: number,
    surveillanceRadiusKm?: number
  ): Promise<ApiResponse<GeneratedAdvisory>> => {
    return apiClient.post<GeneratedAdvisory>(ENDPOINTS.ADVISORY_INTELLIGENCE.OFFICER, {
      district,
      language,
      containmentRadiusKm,
      surveillanceRadiusKm,
    });
  },

  getCaseAdvisory: async (caseId: string): Promise<ApiResponse<GeneratedAdvisory>> => {
    return apiClient.get<GeneratedAdvisory>(ENDPOINTS.ADVISORY_INTELLIGENCE.CASE(caseId));
  },

  getDiseaseGuidance: async (
    disease: string,
    role: string = 'FARMER',
    language: string = 'en'
  ): Promise<ApiResponse<KnowledgeChunkResponse>> => {
    const url = `${ENDPOINTS.ADVISORY_INTELLIGENCE.DISEASE(disease)}?role=${role}&language=${language}`;
    return apiClient.get<KnowledgeChunkResponse>(url);
  },
};
