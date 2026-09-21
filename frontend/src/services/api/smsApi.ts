import { apiClient, ApiResponse } from './apiClient';
import { ENDPOINTS } from './endpoints';

export interface SmsWebhookPayload {
  provider?: string;
  messageId: string;
  senderPhone: string;
  messageText: string;
  timestamp?: string;
}

export interface SmsResponseData {
  messageId: string;
  senderPhone: string;
  responseText: string;
  status: string; // PROCESSED, ALREADY_EXISTS, REJECTED, HELP, ERROR
  caseNumber?: string;
  riskScore?: number;
  priority?: string;
  assignedDoctor?: string;
}

export interface SmsOutboxRecord {
  messageId: string;
  recipientPhone: string;
  messageText: string;
  timestamp: string;
}

export const smsApi = {
  sendIncomingSms: async (payload: SmsWebhookPayload): Promise<ApiResponse<SmsResponseData>> => {
    return apiClient.post<SmsResponseData>(ENDPOINTS.SMS.WEBHOOK, payload);
  },

  getOutbox: async (): Promise<ApiResponse<SmsOutboxRecord[]>> => {
    return apiClient.get<SmsOutboxRecord[]>(ENDPOINTS.SMS.OUTBOX);
  },
};

