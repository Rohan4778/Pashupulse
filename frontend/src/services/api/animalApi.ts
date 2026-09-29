import { apiClient, ApiResponse } from './apiClient';
import { ENDPOINTS } from './endpoints';
import { Animal, PassportTimelineEntry } from '../../modules/farmer/types/farmer.types';

export interface AnimalPassportResponse {
  animal: Animal;
  timeline: PassportTimelineEntry[];
}

export interface AnimalImageAnalysisResult {
  species?: string;
  possibleBreed?: string;
  breedConfidence?: 'LOW' | 'MODERATE' | 'HIGH' | 'UNKNOWN';
  visibleObservations?: string[];
  imageQuality?: 'POOR' | 'FAIR' | 'GOOD';
  animalVisible?: boolean;
  suitableForIdentification?: boolean;
  limitations?: string[];
  disclaimer?: string;
}

export const animalApi = {
  getAnimals: async (): Promise<ApiResponse<Animal[]>> => {
    return apiClient.get<Animal[]>(ENDPOINTS.ANIMALS.LIST);
  },

  getAnimalById: async (id: string): Promise<ApiResponse<Animal>> => {
    return apiClient.get<Animal>(ENDPOINTS.ANIMALS.GET_BY_ID(id));
  },

  getPassport: async (id: string): Promise<ApiResponse<AnimalPassportResponse>> => {
    return apiClient.get<AnimalPassportResponse>(ENDPOINTS.ANIMALS.PASSPORT(id));
  },

  registerAnimal: async (animal: Partial<Animal>): Promise<ApiResponse<Animal>> => {
    return apiClient.post<Animal>(ENDPOINTS.ANIMALS.REGISTER, animal);
  },

  analyzeImage: async (file: File | Blob): Promise<ApiResponse<AnimalImageAnalysisResult>> => {
    const formData = new FormData();
    const fileName = file instanceof File ? file.name : 'animal_photo.jpg';
    formData.append('image', file, fileName);
    return apiClient.postFormData<AnimalImageAnalysisResult>(ENDPOINTS.ANIMALS.IMAGE_ANALYSIS, formData);
  },
};
