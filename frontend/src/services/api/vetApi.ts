import { apiClient, ApiResponse } from './apiClient';
import { ENDPOINTS } from './endpoints';
import {
  ExaminationRecord,
  TreatmentRecord,
  SampleRecord,
} from '../../modules/vet/types/vet.types';

export const vetApi = {
  // 1. Clinical Examinations
  getExaminations: async (caseId?: string): Promise<ApiResponse<ExaminationRecord[]>> => {
    const url = caseId
      ? `${ENDPOINTS.VET.EXAMINATIONS}?caseId=${encodeURIComponent(caseId)}`
      : ENDPOINTS.VET.EXAMINATIONS;
    return apiClient.get<ExaminationRecord[]>(url);
  },

  recordExamination: async (
    exam: Partial<ExaminationRecord>
  ): Promise<ApiResponse<ExaminationRecord>> => {
    return apiClient.post<ExaminationRecord>(ENDPOINTS.VET.EXAMINATIONS, exam);
  },

  // 2. Treatments & Prescriptions
  getTreatments: async (caseId?: string): Promise<ApiResponse<TreatmentRecord[]>> => {
    const url = caseId
      ? `${ENDPOINTS.VET.TREATMENTS}?caseId=${encodeURIComponent(caseId)}`
      : ENDPOINTS.VET.TREATMENTS;
    return apiClient.get<TreatmentRecord[]>(url);
  },

  recordTreatment: async (
    treatment: Partial<TreatmentRecord>
  ): Promise<ApiResponse<TreatmentRecord>> => {
    return apiClient.post<TreatmentRecord>(ENDPOINTS.VET.TREATMENTS, treatment);
  },

  // 3. Laboratory Samples
  getLabSamples: async (caseId?: string): Promise<ApiResponse<SampleRecord[]>> => {
    const url = caseId
      ? `${ENDPOINTS.VET.LAB_SAMPLES}?caseId=${encodeURIComponent(caseId)}`
      : ENDPOINTS.VET.LAB_SAMPLES;
    return apiClient.get<SampleRecord[]>(url);
  },

  recordLabSample: async (
    sample: Partial<SampleRecord>
  ): Promise<ApiResponse<SampleRecord>> => {
    return apiClient.post<SampleRecord>(ENDPOINTS.VET.LAB_SAMPLES, sample);
  },
};

