/**
 * PashuPulse REST API Endpoint Constants
 */
export const API_BASE_URL =
  (import.meta as unknown as { env?: { VITE_API_BASE_URL?: string } }).env?.VITE_API_BASE_URL ||
  'http://localhost:8085/api/v1';

export const ENDPOINTS = {
  // 1. Authentication
  AUTH: {
    LOGIN: `${API_BASE_URL}/auth/login`,
    SIGNUP: `${API_BASE_URL}/auth/signup`,
  },

  // 2. Farms
  FARMS: {
    LIST: `${API_BASE_URL}/farms`,
    CREATE: `${API_BASE_URL}/farms`,
    GET_BY_ID: (id: string) => `${API_BASE_URL}/farms/${id}`,
  },

  // 3. Animals & Health Passport
  ANIMALS: {
    LIST: `${API_BASE_URL}/animals`,
    REGISTER: `${API_BASE_URL}/animals`,
    GET_BY_ID: (id: string) => `${API_BASE_URL}/animals/${id}`,
    PASSPORT: (id: string) => `${API_BASE_URL}/animals/${id}/passport`,
  },

  // 3. Disease Reports & Triage
  DISEASE_REPORTS: {
    SUBMIT: `${API_BASE_URL}/disease-reports`,
    LIST: `${API_BASE_URL}/disease-reports`,
  },

  // 4. Surveillance Cases
  CASES: {
    LIST: `${API_BASE_URL}/cases`,
    GET_BY_ID: (id: string) => `${API_BASE_URL}/cases/${id}`,
    UPDATE_STATUS: (id: string) => `${API_BASE_URL}/cases/${id}/status`,
  },

  // 5. Veterinary Operations
  VET: {
    EXAMINATIONS: `${API_BASE_URL}/clinical-examinations`,
    TREATMENTS: `${API_BASE_URL}/treatments`,
    LAB_SAMPLES: `${API_BASE_URL}/lab-samples`,
  },

  // 6. Vaccinations
  VACCINATIONS: {
    LIST: `${API_BASE_URL}/vaccinations`,
    COMPLETE: (id: string) => `${API_BASE_URL}/vaccinations/${id}/complete`,
  },

  // 7. Advisories
  ADVISORIES: {
    LIST: `${API_BASE_URL}/advisories`,
    CREATE: `${API_BASE_URL}/advisories`,
    TOGGLE: (id: string) => `${API_BASE_URL}/advisories/${id}/toggle`,
  },

  // 8. Officer & GIS Analytics
  OFFICER: {
    DASHBOARD_SUMMARY: `${API_BASE_URL}/officer/dashboard-summary`,
    GIS_RISK_ZONES: `${API_BASE_URL}/gis/risk-zones`,
    GIS_CASE_MARKERS: `${API_BASE_URL}/gis/case-markers`,
    EARLY_WARNINGS: `${API_BASE_URL}/officer/early-warnings`,
    BIOSECURITY_ASSESSMENT: `${API_BASE_URL}/farmers/biosecurity-assessment`,
  },

  // 9. AI Risk Intelligence
  AI: {
    RISK_PREDICTIONS: `${API_BASE_URL}/ai/risk-predictions`,
    DISTRICT_PREDICTION: (district: string) => `${API_BASE_URL}/ai/risk-predictions/${encodeURIComponent(district)}`,
  },

  // 10. GenAI + RAG Advisory Intelligence
  ADVISORY_INTELLIGENCE: {
    FARMER: `${API_BASE_URL}/advisory/farmer`,
    VET: `${API_BASE_URL}/advisory/vet`,
    OFFICER: `${API_BASE_URL}/advisory/officer`,
    CASE: (caseId: string) => `${API_BASE_URL}/advisory/case/${encodeURIComponent(caseId)}`,
    DISEASE: (disease: string) => `${API_BASE_URL}/advisory/disease/${encodeURIComponent(disease)}`,
  },

  // 11. Offline-First Sync Gateway
  SYNC: {
    DISEASE_REPORTS: `${API_BASE_URL}/sync/disease-reports`,
    STATUS: (clientReportId: string) => `${API_BASE_URL}/sync/status/${encodeURIComponent(clientReportId)}`,
  },

  // 12. IVR Voice Reporting Gateway
  IVR: {
    START: `${API_BASE_URL}/ivr/session/start`,
    INPUT: `${API_BASE_URL}/ivr/session/input`,
    END: (sessionId: string) => `${API_BASE_URL}/ivr/session/end?sessionId=${encodeURIComponent(sessionId)}`,
    GET_SESSION: (sessionId: string) => `${API_BASE_URL}/ivr/session/${encodeURIComponent(sessionId)}`,
    WEBHOOK: `${API_BASE_URL}/ivr/webhook`,
  },

  // 13. Structured SMS Fallback
  SMS: {
    WEBHOOK: `${API_BASE_URL}/sms/webhook`,
    OUTBOX: `${API_BASE_URL}/sms/outbox`,
  },
} as const;
