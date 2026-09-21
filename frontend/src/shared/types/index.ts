import { MAHARASHTRA_DISTRICTS, MaharashtraDistrict } from '../constants/maharashtraDistricts';

export { MAHARASHTRA_DISTRICTS };
export type { MaharashtraDistrict };

export type AnimalSpecies = 'cow' | 'buffalo' | 'goat' | 'sheep' | 'poultry' | 'other';

export type SurveillanceCaseStatus = 'pending' | 'under_review' | 'resolved' | 'escalated';

export type CaseUrgency = 'routine' | 'urgent' | 'critical';

export type DistrictName = MaharashtraDistrict;

export type RiskLevel = 'low' | 'medium' | 'high';

export interface SharedAnimal {
  id: string;
  name: string;
  species: AnimalSpecies;
  animalCategory?: string;
  customAnimalName?: string;
  breed: string;
  gender: 'male' | 'female';
  age: string;
  tagId: string;
  ownerName: string;
  ownerMobile: string;
  village: string;
  district: DistrictName;
}

export interface SharedCase {
  id: string;
  animalId: string;
  animalName: string;
  species: AnimalSpecies;
  animalCategory?: string;
  customAnimalName?: string;
  breed: string;
  farmerName: string;
  farmerMobile: string;
  village: string;
  district: DistrictName;
  symptoms: string[];
  description: string;
  reportDate: string;
  status: SurveillanceCaseStatus;
  priority: CaseUrgency;
  assignedVetName?: string;
  resolutionNotes?: string;
}

export interface SharedVaccination {
  id: string;
  animalId: string;
  animalName: string;
  species: AnimalSpecies;
  animalCategory?: string;
  customAnimalName?: string;
  vaccineName: string;
  targetDisease: string;
  dueDate: string;
  completedDate?: string;
  batchNumber?: string;
  status: 'upcoming' | 'completed' | 'missed';
  district: DistrictName;
  assignedVetName: string;
}

export interface SharedLabSample {
  id: string;
  caseId: string;
  animalName: string;
  sampleType: string;
  collectionDate: string;
  district: DistrictName;
  destinationLab: string;
  status: 'collected' | 'in_transit' | 'analyzing' | 'completed';
  resultSummary?: string;
}

export interface SharedAdvisory {
  id: string;
  title: string;
  category: 'Heat Stress' | 'Disease Outbreak' | 'Vaccination Drive' | 'Biosecurity' | 'Seasonal Care';
  district: DistrictName | 'All Districts';
  content: string;
  severity: 'urgent' | 'high' | 'normal' | 'info';
  publishedDate: string;
  issuedBy: string;
  active: boolean;
}

