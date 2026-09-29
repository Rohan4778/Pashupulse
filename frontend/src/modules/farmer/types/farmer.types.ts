export type AnimalType = 'cow' | 'buffalo' | 'goat' | 'sheep' | 'poultry' | 'other';

export const CUSTOM_ANIMAL_CATEGORIES = [
  'Horse',
  'Donkey',
  'Camel',
  'Dog',
  'Cat',
  'Rabbit',
  'Duck',
  'Turkey',
  'Pig',
  'Fish',
  'Bee Colony',
  'Pet Animal',
  'Wildlife Rescue Animal',
  'Other',
] as const;

export type CustomAnimalCategory = (typeof CUSTOM_ANIMAL_CATEGORIES)[number];

export type AnimalHealthStatus = 'healthy' | 'sick' | 'under_observation' | 'recovered';

export type CaseStatus = 'pending' | 'under_review' | 'resolved';

export type VaccineStatus = 'upcoming' | 'completed' | 'missed';

export type AdvisorySeverity = 'urgent' | 'high' | 'normal' | 'info';

export interface Animal {
  id: string;
  name: string;
  type: AnimalType;
  animalCategory?: string;
  customAnimalName?: string;
  breed: string;
  gender: 'male' | 'female';
  age: string; // e.g. "4 years" or "8 months"
  tagId?: string;
  photoUrl: string;
  village: string;
  ownerName: string;
  ownerMobile: string;
  healthStatus: AnimalHealthStatus;
  registeredDate: string;
}

export interface SymptomReport {
  id: string;
  animalId: string;
  animalName: string;
  animalType: AnimalType;
  animalCategory?: string;
  customAnimalName?: string;
  symptoms: string[];
  description: string;
  photoUrl?: string;
  voiceNoteDuration?: string;
  reportDate: string;
  status: CaseStatus;
  assignedVetName?: string;
  assignedVetMobile?: string;
  vetNotes?: string;
  latitude?: number;
  longitude?: number;
  locationAccuracyMeters?: number;
  weatherUnavailable?: boolean;
}

export interface VaccineRecord {
  id: string;
  animalId: string;
  animalName: string;
  animalType: AnimalType;
  animalCategory?: string;
  customAnimalName?: string;
  vaccineName: string;
  diseaseTarget: string;
  dueDate: string;
  completedDate?: string;
  status: VaccineStatus;
  batchNumber?: string;
  dispensaryName?: string;
}

export interface Advisory {
  id: string;
  title: string;
  category: string;
  severity: AdvisorySeverity;
  publishDate: string;
  summary: string;
  detailedGuidance: string[];
  actionTips: string[];
  source: string;
}

export interface PassportTimelineEntry {
  id: string;
  animalId: string;
  date: string;
  title: string;
  type: 'registration' | 'symptom' | 'vaccination' | 'treatment';
  description: string;
  actor: string;
  statusBadge?: string;
}

export interface Farm {
  id: string;
  farmerId: string;
  farmName: string;
  village: string;
  taluka: string;
  district: string;
  latitude: number;
  longitude: number;
  biosecurityScore?: number;
  createdAt?: string;
}

export interface SuspectedCondition {
  condition: string;
  likelihood: string;
  reason: string;
}

export interface TriageEvaluation {
  reportId: string;
  caseNumber: string;
  status: string;
  riskScore: number;
  riskLevel: 'CRITICAL' | 'HIGH' | 'MODERATE' | 'LOW' | string;
  priority: 'critical' | 'urgent' | 'routine' | string;
  assignedDoctor?: string;
  assessmentSource?: string;
  aiProvider?: string;
  aiModel?: string;
  confidence?: string;
  overallAssessment?: string;
  reasoning?: string;
  veterinaryReviewRequired?: boolean;
  disclaimer?: string;
  location?: {
    latitude: number;
    longitude: number;
    accuracyMeters?: number;
  };
  weatherContext?: {
    temperatureC: number;
    humidityPercent: number;
    rainfallMm: number;
    windSpeedKmh: number;
    condition: string;
    observedAt: string;
    source: string;
    unavailable?: boolean;
  };
  weatherUnavailable?: boolean;
  aiSuggestion?: {
    riskScore: number;
    riskLevel: string;
    priority: string;
    suspectedConditions: SuspectedCondition[];
    recommendedChecks: string[];
    suggestedActions: string[];
    zoonoticWarning?: string | null;
    assessmentSource?: string;
    aiProvider?: string;
    aiModel?: string;
    confidence?: string;
    overallAssessment?: string;
    reasoning?: string;
    veterinaryReviewRequired?: boolean;
    disclaimer?: string;
  };
}


