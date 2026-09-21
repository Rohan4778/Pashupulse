export type VetCaseStatus = 'pending' | 'under_review' | 'resolved' | 'escalated';

export type CasePriority = 'routine' | 'urgent' | 'critical';

export type SampleType =
  | 'blood'
  | 'serum'
  | 'nasal_swab'
  | 'oral_swab'
  | 'tissue'
  | 'milk'
  | 'fecal'
  | 'skin_scraping';

export type SampleStatus = 'collected' | 'in_transit' | 'analyzing' | 'completed';

export type EscalationTarget = 'dvo_officer' | 'specialist_pathologist' | 'state_epidemiologist' | 'central_lab';

export type EscalationStatus = 'pending' | 'accepted' | 'resolved';

export interface AISuggestion {
  suspectedConditions: { condition: string; likelihood: 'High' | 'Moderate' | 'Low'; reason: string }[];
  recommendedChecks: string[];
  suggestedActions: string[];
  zoonoticWarning?: string;
  assessmentSource?: string;
  aiProvider?: string;
  aiModel?: string;
  confidence?: string;
  overallAssessment?: string;
  reasoning?: string;
  disclaimer?: string;
}

export interface VetCase {
  id: string; // e.g. "CAS-1055"
  animalId: string;
  animalName: string;
  animalType: 'cow' | 'buffalo' | 'goat' | 'sheep' | 'poultry' | 'other';
  breed: string;
  age: string;
  tagId?: string;
  farmerName: string;
  farmerMobile: string;
  village: string;
  symptoms: string[];
  description: string;
  photoUrls?: string[];
  reportDate: string;
  status: VetCaseStatus;
  priority: CasePriority;
  assignedDoctor: string;
  clinicalNotes?: string;
  aiSuggestion?: AISuggestion;
  assessmentSource?: string;
  aiProvider?: string;
  aiModel?: string;
}

export interface ExaminationRecord {
  id: string;
  caseId: string;
  animalId: string;
  animalName: string;
  date: string;
  temperature: string; // e.g. "103.4 °F"
  weight: string; // e.g. "340 kg"
  pulseRate?: string; // e.g. "68 bpm"
  respiratoryCondition: string; // e.g. "Normal" / "Labored" / "Rapid"
  mucousMembrane: string; // e.g. "Pink" / "Pale" / "Congested" / "Jaundiced"
  rumenMotility?: string; // e.g. "2 per 2 min"
  physicalObservations: string;
  clinicalDiagnosis: string;
  vetName: string;
}

export interface TreatmentRecord {
  id: string;
  caseId: string;
  animalId: string;
  animalName: string;
  date: string;
  medicineName: string;
  dosage: string; // e.g. "15 ml"
  duration: string; // e.g. "3 days"
  frequency: string; // e.g. "Twice daily (BD)"
  instructions: string;
  followUpDate?: string;
  vetName: string;
}

export interface SampleRecord {
  id: string; // e.g. "SMP-0001"
  caseId: string;
  animalId: string;
  animalName: string;
  sampleType: SampleType;
  collectionDate: string;
  collectedBy: string;
  storageTemp: string; // e.g. "4°C (Cold Chain)"
  destinationLab: string;
  status: SampleStatus;
  notes?: string;
  qrCodeUrl?: string;
}

export interface VaccinationTask {
  id: string;
  animalId: string;
  animalName: string;
  animalType: string;
  farmerName: string;
  village: string;
  vaccineName: string;
  diseaseTarget: string;
  dueDate: string;
  completedDate?: string;
  status: 'upcoming' | 'completed' | 'missed';
  batchNumber?: string;
  assignedVet: string;
}

export interface RouteStop {
  id: string;
  time: string;
  village: string;
  farmerName: string;
  animalName: string;
  purpose: string;
  priority: CasePriority;
  latLngApprox: string;
  completed: boolean;
}

export interface EscalationRecord {
  id: string; // e.g. "ESC-201"
  caseId: string;
  animalName: string;
  farmerName: string;
  village: string;
  targetAuthority: EscalationTarget;
  priority: 'urgent' | 'high' | 'routine';
  reason: string;
  clinicalNotes: string;
  escalatedDate: string;
  escalatedBy: string;
  status: EscalationStatus;
  responseNotes?: string;
}

