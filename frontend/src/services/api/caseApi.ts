import { apiClient, ApiResponse } from './apiClient';
import { ENDPOINTS } from './endpoints';

export const caseApi = {
  getCases: async (): Promise<ApiResponse<any[]>> => {
    return apiClient.get<any[]>(ENDPOINTS.CASES.LIST);
  },

  getCaseById: async (id: string): Promise<ApiResponse<any>> => {
    return apiClient.get<any>(ENDPOINTS.CASES.GET_BY_ID(id));
  },

  updateStatus: async (
    id: string,
    status: string,
    clinicalNotes?: string
  ): Promise<ApiResponse<any>> => {
    return apiClient.patch<any>(ENDPOINTS.CASES.UPDATE_STATUS(id), {
      status,
      clinicalNotes,
    });
  },
};


