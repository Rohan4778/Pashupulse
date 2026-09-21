import { apiClient, ApiResponse } from './apiClient';
import { ENDPOINTS } from './endpoints';
import {
  OfficerKPIs,
  DistrictRiskZone,
  SharedCase,
  SharedAdvisory,
  DistrictCaseStat,
  DiseaseCategoryDistribution,
  DiseaseTrendDataPoint,
} from '../../modules/officer/types/officer.types';

export interface DashboardSummaryResponse {
  kpis: OfficerKPIs;
  districtStats: DistrictCaseStat[];
  diseaseCategories: DiseaseCategoryDistribution[];
  diseaseTrends: DiseaseTrendDataPoint[];
}

export interface GisCaseMarker {
  id: string;
  caseNumber: string;
  animalName: string;
  species: string;
  disease: string;
  district: string;
  village: string;
  latitude: number;
  longitude: number;
  riskScore: number;
  priority: string;
  status: string;
  reportDate: string;
}

export const officerApi = {
  // 1. Dashboard Analytics Summary
  getDashboardSummary: async (): Promise<ApiResponse<DashboardSummaryResponse>> => {
    return apiClient.get<DashboardSummaryResponse>(ENDPOINTS.OFFICER.DASHBOARD_SUMMARY);
  },

  // 2. GIS Risk Zones Matrix
  getGisRiskZones: async (): Promise<ApiResponse<DistrictRiskZone[]>> => {
    return apiClient.get<DistrictRiskZone[]>(ENDPOINTS.OFFICER.GIS_RISK_ZONES);
  },

  // 3. GIS Case Markers Telemetry
  getGisCaseMarkers: async (): Promise<ApiResponse<GisCaseMarker[]>> => {
    return apiClient.get<GisCaseMarker[]>(ENDPOINTS.OFFICER.GIS_CASE_MARKERS);
  },

  // 4. Early Warning Epidemiological Alerts
  getEarlyWarnings: async (): Promise<ApiResponse<any[]>> => {
    return apiClient.get<any[]>(ENDPOINTS.OFFICER.EARLY_WARNINGS);
  },

  // 5. Surveillance Cases Oversight
  getAllCases: async (): Promise<ApiResponse<SharedCase[]>> => {
    return apiClient.get<SharedCase[]>(ENDPOINTS.CASES.LIST);
  },

  // 6. Advisories Management
  getAdvisories: async (): Promise<ApiResponse<SharedAdvisory[]>> => {
    return apiClient.get<SharedAdvisory[]>(ENDPOINTS.ADVISORIES.LIST);
  },

  createAdvisory: async (
    advisory: Partial<SharedAdvisory>
  ): Promise<ApiResponse<SharedAdvisory>> => {
    return apiClient.post<SharedAdvisory>(ENDPOINTS.ADVISORIES.CREATE, advisory);
  },

  toggleAdvisory: async (id: string): Promise<ApiResponse<SharedAdvisory>> => {
    return apiClient.patch<SharedAdvisory>(ENDPOINTS.ADVISORIES.TOGGLE(id), {});
  },
};

