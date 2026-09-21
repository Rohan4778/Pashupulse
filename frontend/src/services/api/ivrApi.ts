import { apiClient, ApiResponse } from './apiClient';
import { ENDPOINTS } from './endpoints';

export interface IVRSessionStartPayload {
  callerPhone: string;
  language?: string; // mr, hi, en
  farmerId?: string;
}

export interface IVRInputPayload {
  sessionId: string;
  input: string;
}

export interface IVRWebhookPayload {
  provider?: string;
  callId?: string;
  callerPhone?: string;
  event?: string;
  input?: string;
  sessionId?: string;
}

export interface IVRSessionResponseData {
  sessionId: string;
  callId: string;
  callerPhone: string;
  language: string;
  currentState: string;
  promptText: string;
  allowedInputs: string[];
  selectedAnimalId?: string;
  selectedAnimalName?: string;
  selectedSymptoms?: string[];
  caseNumber?: string;
  riskScore?: number;
  priority?: string;
  assignedDoctor?: string;
  suspectedCondition?: string;
  callEnded: boolean;
  status: string;
  message?: string;
}

export const ivrApi = {
  startSession: async (payload: IVRSessionStartPayload): Promise<ApiResponse<IVRSessionResponseData>> => {
    return apiClient.post<IVRSessionResponseData>(ENDPOINTS.IVR.START, payload);
  },

  processInput: async (payload: IVRInputPayload): Promise<ApiResponse<IVRSessionResponseData>> => {
    return apiClient.post<IVRSessionResponseData>(ENDPOINTS.IVR.INPUT, payload);
  },

  endSession: async (sessionId: string): Promise<ApiResponse<string>> => {
    return apiClient.post<string>(ENDPOINTS.IVR.END(sessionId), {});
  },

  getSession: async (sessionId: string): Promise<ApiResponse<IVRSessionResponseData>> => {
    return apiClient.get<IVRSessionResponseData>(ENDPOINTS.IVR.GET_SESSION(sessionId));
  },

  sendWebhook: async (payload: IVRWebhookPayload): Promise<ApiResponse<IVRSessionResponseData>> => {
    return apiClient.post<IVRSessionResponseData>(ENDPOINTS.IVR.WEBHOOK, payload);
  },
};

