import { apiClient, ApiResponse } from './apiClient';
import { ENDPOINTS } from './endpoints';
import { Farm } from '../../modules/farmer/types/farmer.types';

export const farmApi = {
  getFarms: async (): Promise<ApiResponse<Farm[]>> => {
    return apiClient.get<Farm[]>(ENDPOINTS.FARMS.LIST);
  },

  createFarm: async (data: Partial<Farm>): Promise<ApiResponse<Farm>> => {
    return apiClient.post<Farm>(ENDPOINTS.FARMS.CREATE, data);
  },

  getFarmById: async (id: string): Promise<ApiResponse<Farm>> => {
    return apiClient.get<Farm>(ENDPOINTS.FARMS.GET_BY_ID(id));
  },
};

