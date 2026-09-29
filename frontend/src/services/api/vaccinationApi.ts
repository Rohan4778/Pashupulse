import { apiClient, ApiResponse } from './apiClient';
import { ENDPOINTS } from './endpoints';
import { VaccineRecord } from '../../modules/farmer/types/farmer.types';

export const vaccinationApi = {
  getVaccinations: async (params?: {
    animalId?: string;
    status?: string;
  }): Promise<ApiResponse<VaccineRecord[]>> => {
    let url = ENDPOINTS.VACCINATIONS.LIST;
    const searchParams = new URLSearchParams();
    if (params?.animalId) searchParams.append('animalId', params.animalId);
    if (params?.status) searchParams.append('status', params.status);
    const queryString = searchParams.toString();
    if (queryString) {
      url += `?${queryString}`;
    }
    return apiClient.get<VaccineRecord[]>(url);
  },

  completeVaccination: async (
    id: string,
    batchNumber?: string
  ): Promise<ApiResponse<VaccineRecord>> => {
    return apiClient.patch<VaccineRecord>(ENDPOINTS.VACCINATIONS.COMPLETE(id), {
      batchNumber,
    });
  },
};

