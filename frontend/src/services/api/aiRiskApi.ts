import { apiClient, ApiResponse } from './apiClient';
import { ENDPOINTS } from './endpoints';

export interface RiskFactorContribution {
  feature: string;
  value: string;
  impact: 'HIGH' | 'MEDIUM' | 'LOW';
  percentageImpact: string;
  explanation: string;
}

export interface AiRiskPrediction {
  id: string;
  district: string;
  riskScore: number;
  riskLevel: 'HIGH' | 'MEDIUM' | 'LOW';
  ruleScore: number;
  mlScore: number;
  weatherScore: number;
  predictionWindow: string;
  modelVersion: string;
  modelMode: string;
  datasetMode: string;
  weatherDataSource: string;
  topContributingFactors: RiskFactorContribution[];
  recommendedAction: string;
  disclaimer: string;
  generatedAt: string;
}

export const aiRiskApi = {
  getRiskPredictions: async (): Promise<ApiResponse<AiRiskPrediction[]>> => {
    return apiClient.get<AiRiskPrediction[]>(ENDPOINTS.AI.RISK_PREDICTIONS);
  },

  getDistrictPrediction: async (district: string): Promise<ApiResponse<AiRiskPrediction>> => {
    return apiClient.get<AiRiskPrediction>(ENDPOINTS.AI.DISTRICT_PREDICTION(district));
  },
};

