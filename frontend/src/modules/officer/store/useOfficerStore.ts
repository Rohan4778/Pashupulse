import { create } from 'zustand';
import {
  OfficerKPIs,
  DiseaseTrendDataPoint,
  DistrictCaseStat,
  VaccinationProgressData,
  MonthlyReportData,
  DiseaseCategoryDistribution,
  DistrictRiskZone,
  VetStaffWorkload,
  OutbreakCluster,
  DistrictResourceAllocation,
  OneHealthMetric,
  AuditLogEntry,
  RiskLevel,
  SharedCase,
  SharedLabSample,
  SharedAdvisory,
} from '../types/officer.types';
import { MAHARASHTRA_DISTRICTS } from '../../../shared/constants/maharashtraDistricts';
import { officerApi } from '../../../services/api/officerApi';
import { caseApi } from '../../../services/api/caseApi';

const OFFICER_STORE_KEY = 'pashu_officer_data_v2';

interface OfficerStoreData {
  kpis: OfficerKPIs;
  cases: SharedCase[];
  diseaseTrends: DiseaseTrendDataPoint[];
  districtStats: DistrictCaseStat[];
  vaccinationProgress: VaccinationProgressData[];
  monthlyReports: MonthlyReportData[];
  diseaseCategories: DiseaseCategoryDistribution[];
  riskZones: DistrictRiskZone[];
  vetWorkload: VetStaffWorkload[];
  labSamples: SharedLabSample[];
  advisories: SharedAdvisory[];
  outbreakClusters: OutbreakCluster[];
  resources: DistrictResourceAllocation[];
  oneHealthMetrics: OneHealthMetric[];
  auditLogs: AuditLogEntry[];
}

const INITIAL_KPIS: OfficerKPIs = {
  totalCases: 2480,
  activeCases: 312,
  highRiskCases: 38,
  resolvedCases: 2130,
  vaccinationCoveragePercent: 88.6,
  pendingLabReports: 24,
};

const INITIAL_CASES: SharedCase[] = [
  {
    id: 'CAS-1060',
    animalId: 'anm_8',
    animalName: 'Manik (Deoni Bull)',
    species: 'cow',
    breed: 'Deoni',
    farmerName: 'Santosh Jadhav',
    farmerMobile: '9876543220',
    village: 'Malkapur',
    district: 'Satara',
    symptoms: ['notEating', 'fever', 'cough'],
    description: 'High fever, profuse frothy salivation, oral vesicles. Suspected index FMD case.',
    reportDate: '2026-08-30',
    status: 'escalated',
    priority: 'critical',
    assignedVetName: 'Dr. Sunita Deshmukh (LDO)',
  },
  {
    id: 'CAS-1055',
    animalId: 'anm_4',
    animalName: 'Sonu (Osmanabadi Goat)',
    species: 'goat',
    breed: 'Osmanabadi',
    farmerName: 'Ramesh Patil',
    farmerMobile: '9876543210',
    village: 'Shirwal',
    district: 'Satara',
    symptoms: ['notEating', 'fever', 'skinProblem'],
    description: 'Papules and scabs around muzzle. Suspected contagious ecthyma / orf.',
    reportDate: '2026-09-01',
    status: 'pending',
    priority: 'urgent',
    assignedVetName: 'Dr. Sunita Deshmukh (LDO)',
  },
  {
    id: 'CAS-1042',
    animalId: 'anm_2',
    animalName: 'Laxmi (Murrah Buffalo)',
    species: 'buffalo',
    breed: 'Murrah',
    farmerName: 'Ramesh Patil',
    farmerMobile: '9876543210',
    village: 'Shirwal',
    district: 'Satara',
    symptoms: ['difficultyWalking', 'weakness'],
    description: 'Interdigital swelling & solar hoof abscess under antibiotic course.',
    reportDate: '2026-08-27',
    status: 'under_review',
    priority: 'routine',
    assignedVetName: 'Dr. Sunita Deshmukh (LDO)',
  },
  {
    id: 'CAS-1038',
    animalId: 'anm_12',
    animalName: 'Rani (Crossbred Cow)',
    species: 'cow',
    breed: 'HF Cross',
    farmerName: 'Anil Kulkarni',
    farmerMobile: '9876543244',
    village: 'Baramati Rural',
    district: 'Pune',
    symptoms: ['skinProblem', 'fever'],
    description: 'Circumscribed cutaneous nodules, edema in dewlap. Suspected Lumpy Skin Disease (LSD).',
    reportDate: '2026-08-29',
    status: 'under_review',
    priority: 'urgent',
    assignedVetName: 'Dr. Rajesh Gaikwad (VO)',
  },
  {
    id: 'CAS-1035',
    animalId: 'anm_15',
    animalName: 'Kalu (Indigenous Bull)',
    species: 'cow',
    breed: 'Dangi',
    farmerName: 'Balasaheb Shirole',
    farmerMobile: '9876543277',
    village: 'Akole North',
    district: 'Ahmednagar',
    symptoms: ['fever', 'skinProblem'],
    description: 'Severe generalized cutaneous nodules and high pyrexia.',
    reportDate: '2026-09-02',
    status: 'escalated',
    priority: 'critical',
    assignedVetName: 'Dr. Nitin Kadam (VO)',
  },
  {
    id: 'CAS-1030',
    animalId: 'anm_19',
    animalName: 'Raja (Khillari Ox)',
    species: 'cow',
    breed: 'Khillari',
    farmerName: 'Vikas Shinde',
    farmerMobile: '9876543260',
    village: 'Miraj East',
    district: 'Sangli',
    symptoms: ['fever', 'cough'],
    description: 'Submandibular edema, acute dyspnea, suspected Haemorrhagic Septicaemia (HS).',
    reportDate: '2026-08-26',
    status: 'resolved',
    priority: 'critical',
    assignedVetName: 'Dr. Meena Thorat (LDO)',
    resolutionNotes: 'Early antimicrobial intervention with Oxytetracycline & supportive care. Fully recovered.',
  },
  {
    id: 'CAS-1025',
    animalId: 'anm_22',
    animalName: 'Ganga (Crossbred Cow)',
    species: 'cow',
    breed: 'Jersey Cross',
    farmerName: 'Eknath Chavan',
    farmerMobile: '9876543290',
    village: 'Shirol',
    district: 'Kolhapur',
    symptoms: ['difficultyWalking', 'notEating'],
    description: 'Acute lameness in left hindlimb with crepitus swelling in thigh muscle.',
    reportDate: '2026-09-01',
    status: 'under_review',
    priority: 'urgent',
    assignedVetName: 'Dr. Sanjay Patil (VO)',
  },
  {
    id: 'CAS-1015',
    animalId: 'anm_25',
    animalName: 'Champa (Goat Flock Index)',
    species: 'goat',
    breed: 'Sangamneri',
    farmerName: 'Ganesh Mali',
    farmerMobile: '9876543285',
    village: 'Pandharpur South',
    district: 'Solapur',
    symptoms: ['diarrhea', 'fever', 'notEating'],
    description: 'Necrotic stomatitis and profuse diarrhea. Ring vaccination deployed for PPR.',
    reportDate: '2026-08-22',
    status: 'resolved',
    priority: 'urgent',
    assignedVetName: 'Dr. Prakash Chavan (VO)',
    resolutionNotes: 'Flock quarantined and treated. Ring vaccination completed for 120 goats.',
  },
  {
    id: 'CAS-1010',
    animalId: 'anm_30',
    animalName: 'Shambhu (Nagpuri Buffalo)',
    species: 'buffalo',
    breed: 'Nagpuri',
    farmerName: 'Kishor Wankhede',
    farmerMobile: '9876543310',
    village: 'Hingna Rural',
    district: 'Nagpur',
    symptoms: ['fever', 'weakness'],
    description: 'Persistent fluctuating undulating fever and hygroma swelling.',
    reportDate: '2026-08-31',
    status: 'under_review',
    priority: 'urgent',
    assignedVetName: 'Dr. Vandana Meshram (LDO)',
  },
  {
    id: 'CAS-1005',
    animalId: 'anm_34',
    animalName: 'Heera (Red Kandhari Cow)',
    species: 'cow',
    breed: 'Red Kandhari',
    farmerName: 'Madhavrao Shinde',
    farmerMobile: '9876543325',
    village: 'Biloli Border',
    district: 'Nanded',
    symptoms: ['notEating', 'fever'],
    description: 'Vesicular erosion on tongue and severe salivation.',
    reportDate: '2026-09-03',
    status: 'escalated',
    priority: 'critical',
    assignedVetName: 'Dr. Anant Rathod (VO)',
  },
  {
    id: 'CAS-0995',
    animalId: 'anm_40',
    animalName: 'Bhim (Gaolao Bull)',
    species: 'cow',
    breed: 'Gaolao',
    farmerName: 'Pravin Deshmukh',
    farmerMobile: '9876543340',
    village: 'Achalpur',
    district: 'Amravati',
    symptoms: ['fever', 'cough'],
    description: 'Respiratory distress and fever during heavy monsoon transition.',
    reportDate: '2026-08-28',
    status: 'resolved',
    priority: 'routine',
    assignedVetName: 'Dr. Swapnil Tayade (VO)',
  },
  {
    id: 'CAS-0990',
    animalId: 'anm_45',
    animalName: 'Moti (Gir Cross Cow)',
    species: 'cow',
    breed: 'Gir Cross',
    farmerName: 'Narayan Dhas',
    farmerMobile: '9876543355',
    village: 'Georai',
    district: 'Beed',
    symptoms: ['fever', 'skinProblem'],
    description: 'Isolated skin nodules treated proactively with supportive therapy.',
    reportDate: '2026-08-29',
    status: 'resolved',
    priority: 'urgent',
    assignedVetName: 'Dr. Prashant Mule (VO)',
  },
  {
    id: 'CAS-0988',
    animalId: 'anm_1',
    animalName: 'Gauri (Gir Cow)',
    species: 'cow',
    breed: 'Gir',
    farmerName: 'Ramesh Patil',
    farmerMobile: '9876543210',
    village: 'Shirwal',
    district: 'Satara',
    symptoms: ['eyeProblem'],
    description: 'Infectious bovine keratoconjunctivitis (Pinkeye) resolved after topical ciprofloxacin drops.',
    reportDate: '2026-08-12',
    status: 'resolved',
    priority: 'routine',
    assignedVetName: 'Dr. Sunita Deshmukh (LDO)',
  },
];

const INITIAL_DISEASE_TRENDS: DiseaseTrendDataPoint[] = [
  { month: 'Apr 2026', fmd: 42, lumpySkin: 68, ppr: 35, bq: 18, hs: 24 },
  { month: 'May 2026', fmd: 38, lumpySkin: 54, ppr: 28, bq: 15, hs: 20 },
  { month: 'Jun 2026', fmd: 29, lumpySkin: 41, ppr: 22, bq: 28, hs: 45 },
  { month: 'Jul 2026', fmd: 31, lumpySkin: 33, ppr: 19, bq: 39, hs: 62 },
  { month: 'Aug 2026', fmd: 48, lumpySkin: 25, ppr: 16, bq: 22, hs: 38 },
  { month: 'Sep 2026', fmd: 36, lumpySkin: 19, ppr: 14, bq: 12, hs: 21 },
];

// District Case Statistics for ALL 36 Maharashtra Districts
export const INITIAL_DISTRICT_STATS: DistrictCaseStat[] = [
  { district: 'Ahmednagar', active: 38, resolved: 295, escalated: 5, total: 338 },
  { district: 'Akola', active: 14, resolved: 110, escalated: 1, total: 125 },
  { district: 'Amravati', active: 12, resolved: 145, escalated: 2, total: 159 },
  { district: 'Beed', active: 28, resolved: 182, escalated: 4, total: 214 },
  { district: 'Bhandara', active: 7, resolved: 78, escalated: 0, total: 85 },
  { district: 'Buldhana', active: 22, resolved: 164, escalated: 3, total: 189 },
  { district: 'Chandrapur', active: 9, resolved: 92, escalated: 1, total: 102 },
  { district: 'Chhatrapati Sambhajinagar', active: 31, resolved: 240, escalated: 4, total: 275 },
  { district: 'Dhule', active: 15, resolved: 130, escalated: 2, total: 147 },
  { district: 'Gadchiroli', active: 5, resolved: 65, escalated: 0, total: 70 },
  { district: 'Gondia', active: 4, resolved: 58, escalated: 0, total: 62 },
  { district: 'Hingoli', active: 18, resolved: 122, escalated: 2, total: 142 },
  { district: 'Jalgaon', active: 19, resolved: 175, escalated: 3, total: 197 },
  { district: 'Jalna', active: 25, resolved: 188, escalated: 3, total: 216 },
  { district: 'Kolhapur', active: 22, resolved: 220, escalated: 2, total: 244 },
  { district: 'Latur', active: 21, resolved: 168, escalated: 2, total: 191 },
  { district: 'Mumbai City', active: 2, resolved: 42, escalated: 0, total: 44 },
  { district: 'Mumbai Suburban', active: 3, resolved: 65, escalated: 0, total: 68 },
  { district: 'Nagpur', active: 6, resolved: 135, escalated: 1, total: 142 },
  { district: 'Nanded', active: 34, resolved: 210, escalated: 5, total: 249 },
  { district: 'Nandurbar', active: 13, resolved: 98, escalated: 1, total: 112 },
  { district: 'Nashik', active: 11, resolved: 185, escalated: 2, total: 198 },
  { district: 'Osmanabad (Dharashiv)', active: 27, resolved: 194, escalated: 3, total: 224 },
  { district: 'Palghar', active: 8, resolved: 88, escalated: 1, total: 97 },
  { district: 'Parbhani', active: 23, resolved: 170, escalated: 3, total: 196 },
  { district: 'Pune', active: 44, resolved: 410, escalated: 4, total: 458 },
  { district: 'Raigad', active: 6, resolved: 82, escalated: 1, total: 89 },
  { district: 'Ratnagiri', active: 4, resolved: 74, escalated: 0, total: 78 },
  { district: 'Sangli', active: 19, resolved: 168, escalated: 3, total: 190 },
  { district: 'Satara', active: 38, resolved: 342, escalated: 6, total: 386 },
  { district: 'Sindhudurg', active: 3, resolved: 62, escalated: 0, total: 65 },
  { district: 'Solapur', active: 26, resolved: 218, escalated: 3, total: 247 },
  { district: 'Thane', active: 6, resolved: 95, escalated: 1, total: 102 },
  { district: 'Wardha', active: 8, resolved: 86, escalated: 1, total: 95 },
  { district: 'Washim', active: 15, resolved: 114, escalated: 2, total: 131 },
  { district: 'Yavatmal', active: 29, resolved: 205, escalated: 4, total: 238 },
];

// Vaccination Progress for ALL 36 Maharashtra Districts
export const INITIAL_VACCINATION_PROGRESS: VaccinationProgressData[] = [
  { district: 'Ahmednagar', target: 280000, achieved: 207200, coveragePercent: 74.0 },
  { district: 'Akola', target: 120000, achieved: 103200, coveragePercent: 86.0 },
  { district: 'Amravati', target: 150000, achieved: 130500, coveragePercent: 87.0 },
  { district: 'Beed', target: 190000, achieved: 148200, coveragePercent: 78.0 },
  { district: 'Bhandara', target: 90000, achieved: 81900, coveragePercent: 91.0 },
  { district: 'Buldhana', target: 160000, achieved: 128000, coveragePercent: 80.0 },
  { district: 'Chandrapur', target: 110000, achieved: 97900, coveragePercent: 89.0 },
  { district: 'Chhatrapati Sambhajinagar', target: 220000, achieved: 167200, coveragePercent: 76.0 },
  { district: 'Dhule', target: 140000, achieved: 117600, coveragePercent: 84.0 },
  { district: 'Gadchiroli', target: 95000, achieved: 83600, coveragePercent: 88.0 },
  { district: 'Gondia', target: 80000, achieved: 74400, coveragePercent: 93.0 },
  { district: 'Hingoli', target: 110000, achieved: 90200, coveragePercent: 82.0 },
  { district: 'Jalgaon', target: 190000, achieved: 157700, coveragePercent: 83.0 },
  { district: 'Jalna', target: 150000, achieved: 118500, coveragePercent: 79.0 },
  { district: 'Kolhapur', target: 190000, achieved: 182400, coveragePercent: 96.0 },
  { district: 'Latur', target: 160000, achieved: 129600, coveragePercent: 81.0 },
  { district: 'Mumbai City', target: 15000, achieved: 14700, coveragePercent: 98.0 },
  { district: 'Mumbai Suburban', target: 25000, achieved: 24000, coveragePercent: 96.0 },
  { district: 'Nagpur', target: 130000, achieved: 120900, coveragePercent: 93.0 },
  { district: 'Nanded', target: 230000, achieved: 165600, coveragePercent: 72.0 },
  { district: 'Nandurbar', target: 120000, achieved: 100800, coveragePercent: 84.0 },
  { district: 'Nashik', target: 200000, achieved: 176000, coveragePercent: 88.0 },
  { district: 'Osmanabad (Dharashiv)', target: 170000, achieved: 130900, coveragePercent: 77.0 },
  { district: 'Palghar', target: 105000, achieved: 94500, coveragePercent: 90.0 },
  { district: 'Parbhani', target: 150000, achieved: 120000, coveragePercent: 80.0 },
  { district: 'Pune', target: 320000, achieved: 291200, coveragePercent: 91.0 },
  { district: 'Raigad', target: 95000, achieved: 87400, coveragePercent: 92.0 },
  { district: 'Ratnagiri', target: 85000, achieved: 80750, coveragePercent: 95.0 },
  { district: 'Sangli', target: 160000, achieved: 136000, coveragePercent: 85.0 },
  { district: 'Satara', target: 250000, achieved: 235000, coveragePercent: 94.0 },
  { district: 'Sindhudurg', target: 65000, achieved: 62400, coveragePercent: 96.0 },
  { district: 'Solapur', target: 240000, achieved: 194400, coveragePercent: 81.0 },
  { district: 'Thane', target: 90000, achieved: 82800, coveragePercent: 92.0 },
  { district: 'Wardha', target: 105000, achieved: 94500, coveragePercent: 90.0 },
  { district: 'Washim', target: 115000, achieved: 97750, coveragePercent: 85.0 },
  { district: 'Yavatmal', target: 210000, achieved: 161700, coveragePercent: 77.0 },
];

const INITIAL_MONTHLY_REPORTS: MonthlyReportData[] = [
  { month: 'Apr', fieldSurveillance: 1840, labConfirmations: 245, quarantineActions: 12 },
  { month: 'May', fieldSurveillance: 2120, labConfirmations: 290, quarantineActions: 18 },
  { month: 'Jun', fieldSurveillance: 2450, labConfirmations: 380, quarantineActions: 28 },
  { month: 'Jul', fieldSurveillance: 2890, labConfirmations: 430, quarantineActions: 34 },
  { month: 'Aug', fieldSurveillance: 3100, labConfirmations: 490, quarantineActions: 26 },
  { month: 'Sep', fieldSurveillance: 1950, labConfirmations: 310, quarantineActions: 14 },
];

const INITIAL_DISEASE_CATEGORIES: DiseaseCategoryDistribution[] = [
  { category: 'Foot & Mouth (FMD)', cases: 586, fill: '#ef4444' },
  { category: 'Lumpy Skin (LSD)', cases: 490, fill: '#f59e0b' },
  { category: 'Haemorrhagic Septicaemia', cases: 385, fill: '#8b5cf6' },
  { category: 'Black Quarter (BQ)', cases: 290, fill: '#06b6d4' },
  { category: 'Peste des Petits (PPR)', cases: 265, fill: '#10b981' },
  { category: 'Other Enzootic', cases: 184, fill: '#64748b' },
];

// District Risk Zones for ALL 36 Maharashtra Districts (Risk Map & GIS Module)
export const INITIAL_RISK_ZONES: DistrictRiskZone[] = [
  {
    id: 'RZ-Ahmednagar',
    district: 'Ahmednagar',
    riskLevel: 'high',
    riskScore: 88,
    activeCasesCount: 38,
    dominantDisease: 'Lumpy Skin Disease (LSD)',
    hotspotVillages: ['Akole North', 'Sangamner', 'Rahuri'],
    quarantineStatus: 'Active',
    lastUpdated: '2026-09-08 09:15 AM',
    ringVaccinationStatus: '16,000 doses deployed (74% complete)',
  },
  {
    id: 'RZ-Akola',
    district: 'Akola',
    riskLevel: 'medium',
    riskScore: 54,
    activeCasesCount: 14,
    dominantDisease: 'Peste des Petits Ruminants (PPR)',
    hotspotVillages: ['Balapur', 'Patur'],
    quarantineStatus: 'Under Watch',
    lastUpdated: '2026-09-08 10:20 AM',
    ringVaccinationStatus: 'Surveillance active in sheep flocks',
  },
  {
    id: 'RZ-Amravati',
    district: 'Amravati',
    riskLevel: 'medium',
    riskScore: 52,
    activeCasesCount: 12,
    dominantDisease: 'Black Quarter (BQ)',
    hotspotVillages: ['Achalpur', 'Morshi'],
    quarantineStatus: 'Under Watch',
    lastUpdated: '2026-09-08 10:45 AM',
    ringVaccinationStatus: 'BQ booster round active',
  },
  {
    id: 'RZ-Beed',
    district: 'Beed',
    riskLevel: 'high',
    riskScore: 76,
    activeCasesCount: 28,
    dominantDisease: 'Haemorrhagic Septicaemia (HS)',
    hotspotVillages: ['Georai', 'Majalgaon', 'Ashti'],
    quarantineStatus: 'Active',
    lastUpdated: '2026-09-08 08:30 AM',
    ringVaccinationStatus: '11,000 doses deployed in floodplains',
  },
  {
    id: 'RZ-Bhandara',
    district: 'Bhandara',
    riskLevel: 'low',
    riskScore: 32,
    activeCasesCount: 7,
    dominantDisease: 'Foot & Mouth Disease (FMD)',
    hotspotVillages: ['Tumsar', 'Mohadi'],
    quarantineStatus: 'Normal',
    lastUpdated: '2026-09-08 11:15 AM',
    ringVaccinationStatus: 'Routine vaccination schedule active',
  },
  {
    id: 'RZ-Buldhana',
    district: 'Buldhana',
    riskLevel: 'high',
    riskScore: 68,
    activeCasesCount: 22,
    dominantDisease: 'Lumpy Skin Disease (LSD)',
    hotspotVillages: ['Malkapur', 'Chikhli'],
    quarantineStatus: 'Active',
    lastUpdated: '2026-09-08 09:45 AM',
    ringVaccinationStatus: 'Ring quarantine in border talukas',
  },
  {
    id: 'RZ-Chandrapur',
    district: 'Chandrapur',
    riskLevel: 'medium',
    riskScore: 48,
    activeCasesCount: 9,
    dominantDisease: 'Anthrax (Surveillance)',
    hotspotVillages: ['Warora', 'Bhadravati'],
    quarantineStatus: 'Under Watch',
    lastUpdated: '2026-09-08 10:05 AM',
    ringVaccinationStatus: 'Buffer zone grazing monitored',
  },
  {
    id: 'RZ-Chhatrapati-Sambhajinagar',
    district: 'Chhatrapati Sambhajinagar',
    riskLevel: 'high',
    riskScore: 82,
    activeCasesCount: 31,
    dominantDisease: 'Lumpy Skin Disease (LSD)',
    hotspotVillages: ['Paithan', 'Gangapur', 'Vaijapur'],
    quarantineStatus: 'Active',
    lastUpdated: '2026-09-08 07:30 AM',
    ringVaccinationStatus: '14,000 doses deployed in dairy belt',
  },
  {
    id: 'RZ-Dhule',
    district: 'Dhule',
    riskLevel: 'medium',
    riskScore: 58,
    activeCasesCount: 15,
    dominantDisease: 'Foot & Mouth Disease (FMD)',
    hotspotVillages: ['Sakri', 'Shirpur'],
    quarantineStatus: 'Under Watch',
    lastUpdated: '2026-09-08 09:00 AM',
    ringVaccinationStatus: 'Border animal transit checkpoints active',
  },
  {
    id: 'RZ-Gadchiroli',
    district: 'Gadchiroli',
    riskLevel: 'low',
    riskScore: 35,
    activeCasesCount: 5,
    dominantDisease: 'Haemorrhagic Septicaemia (HS)',
    hotspotVillages: ['Chamorshi', 'Armori'],
    quarantineStatus: 'Normal',
    lastUpdated: '2026-09-08 11:30 AM',
    ringVaccinationStatus: 'Mobile dispensary remote camps ongoing',
  },
  {
    id: 'RZ-Gondia',
    district: 'Gondia',
    riskLevel: 'low',
    riskScore: 28,
    activeCasesCount: 4,
    dominantDisease: 'Black Quarter (BQ)',
    hotspotVillages: ['Tirora', 'Goregaon'],
    quarantineStatus: 'Normal',
    lastUpdated: '2026-09-08 11:50 AM',
    ringVaccinationStatus: 'Prophylactic coverage 93% achieved',
  },
  {
    id: 'RZ-Hingoli',
    district: 'Hingoli',
    riskLevel: 'medium',
    riskScore: 62,
    activeCasesCount: 18,
    dominantDisease: 'Peste des Petits Ruminants (PPR)',
    hotspotVillages: ['Kalamnuri', 'Basmath'],
    quarantineStatus: 'Under Watch',
    lastUpdated: '2026-09-08 08:40 AM',
    ringVaccinationStatus: 'Small ruminant immunization drive active',
  },
  {
    id: 'RZ-Jalgaon',
    district: 'Jalgaon',
    riskLevel: 'high',
    riskScore: 72,
    activeCasesCount: 19,
    dominantDisease: 'Haemorrhagic Septicaemia (HS)',
    hotspotVillages: ['Raver', 'Bhusawal', 'Chopda'],
    quarantineStatus: 'Active',
    lastUpdated: '2026-09-08 08:15 AM',
    ringVaccinationStatus: '10,500 doses administered',
  },
  {
    id: 'RZ-Jalna',
    district: 'Jalna',
    riskLevel: 'high',
    riskScore: 74,
    activeCasesCount: 25,
    dominantDisease: 'Foot & Mouth Disease (FMD)',
    hotspotVillages: ['Ambad', 'Partur', 'Bhokardan'],
    quarantineStatus: 'Active',
    lastUpdated: '2026-09-08 09:20 AM',
    ringVaccinationStatus: 'FMD ring containment deployed',
  },
  {
    id: 'RZ-Kolhapur',
    district: 'Kolhapur',
    riskLevel: 'low',
    riskScore: 20,
    activeCasesCount: 22,
    dominantDisease: 'Black Quarter (BQ)',
    hotspotVillages: ['Shirol', 'Karvir', 'Hatkanangle'],
    quarantineStatus: 'Normal',
    lastUpdated: '2026-09-08 11:00 AM',
    ringVaccinationStatus: 'Routine vaccination schedule active (96%)',
  },
  {
    id: 'RZ-Latur',
    district: 'Latur',
    riskLevel: 'high',
    riskScore: 70,
    activeCasesCount: 21,
    dominantDisease: 'Brucellosis',
    hotspotVillages: ['Ausa', 'Nilanga', 'Udgir'],
    quarantineStatus: 'Active',
    lastUpdated: '2026-09-08 09:50 AM',
    ringVaccinationStatus: 'Dairy cooperative screening & S19 drive',
  },
  {
    id: 'RZ-Mumbai-City',
    district: 'Mumbai City',
    riskLevel: 'low',
    riskScore: 18,
    activeCasesCount: 2,
    dominantDisease: 'Canine Rabies Ring Surveillance',
    hotspotVillages: ['Colaba', 'Byculla'],
    quarantineStatus: 'Normal',
    lastUpdated: '2026-09-08 11:55 AM',
    ringVaccinationStatus: 'Urban companion animal vaccination active',
  },
  {
    id: 'RZ-Mumbai-Suburban',
    district: 'Mumbai Suburban',
    riskLevel: 'low',
    riskScore: 22,
    activeCasesCount: 3,
    dominantDisease: 'Equine / Companion Zoonoses',
    hotspotVillages: ['Bandra', 'Andheri', 'Kurla'],
    quarantineStatus: 'Normal',
    lastUpdated: '2026-09-08 11:40 AM',
    ringVaccinationStatus: 'Stray canine anti-rabies program active',
  },
  {
    id: 'RZ-Nagpur',
    district: 'Nagpur',
    riskLevel: 'low',
    riskScore: 30,
    activeCasesCount: 6,
    dominantDisease: 'Brucellosis',
    hotspotVillages: ['Hingna', 'Katol', 'Umred'],
    quarantineStatus: 'Normal',
    lastUpdated: '2026-09-08 11:20 AM',
    ringVaccinationStatus: 'Dairy herd screening ongoing (93%)',
  },
  {
    id: 'RZ-Nanded',
    district: 'Nanded',
    riskLevel: 'high',
    riskScore: 90,
    activeCasesCount: 34,
    dominantDisease: 'Foot & Mouth Disease (FMD)',
    hotspotVillages: ['Biloli', 'Degloor', 'Mudkhed', 'Loha'],
    quarantineStatus: 'Active',
    lastUpdated: '2026-09-08 06:50 AM',
    ringVaccinationStatus: '18,500 emergency doses dispatched',
  },
  {
    id: 'RZ-Nandurbar',
    district: 'Nandurbar',
    riskLevel: 'medium',
    riskScore: 56,
    activeCasesCount: 13,
    dominantDisease: 'Peste des Petits Ruminants (PPR)',
    hotspotVillages: ['Navapur', 'Shahada', 'Taloda'],
    quarantineStatus: 'Under Watch',
    lastUpdated: '2026-09-08 09:10 AM',
    ringVaccinationStatus: 'Tribal block mobile vaccination active',
  },
  {
    id: 'RZ-Nashik',
    district: 'Nashik',
    riskLevel: 'medium',
    riskScore: 50,
    activeCasesCount: 11,
    dominantDisease: 'Peste des Petits Ruminants (PPR)',
    hotspotVillages: ['Sinnar', 'Niphad', 'Yeola'],
    quarantineStatus: 'Under Watch',
    lastUpdated: '2026-09-08 10:10 AM',
    ringVaccinationStatus: 'Routine ring vaccination active (88%)',
  },
  {
    id: 'RZ-Osmanabad',
    district: 'Osmanabad (Dharashiv)',
    riskLevel: 'high',
    riskScore: 78,
    activeCasesCount: 27,
    dominantDisease: 'Haemorrhagic Septicaemia (HS)',
    hotspotVillages: ['Tuljapur', 'Omerga', 'Kalamb'],
    quarantineStatus: 'Active',
    lastUpdated: '2026-09-08 08:25 AM',
    ringVaccinationStatus: 'Combined HS-BQ immunization active',
  },
  {
    id: 'RZ-Palghar',
    district: 'Palghar',
    riskLevel: 'low',
    riskScore: 46,
    activeCasesCount: 8,
    dominantDisease: 'Foot & Mouth Disease (FMD)',
    hotspotVillages: ['Dahanu', 'Jawhar', 'Wada'],
    quarantineStatus: 'Normal',
    lastUpdated: '2026-09-08 10:35 AM',
    ringVaccinationStatus: 'Coastal belt surveillance active',
  },
  {
    id: 'RZ-Parbhani',
    district: 'Parbhani',
    riskLevel: 'high',
    riskScore: 75,
    activeCasesCount: 23,
    dominantDisease: 'Lumpy Skin Disease (LSD)',
    hotspotVillages: ['Gangakhed', 'Jintur', 'Pathri'],
    quarantineStatus: 'Active',
    lastUpdated: '2026-09-08 08:55 AM',
    ringVaccinationStatus: 'Vector spraying and goat pox booster',
  },
  {
    id: 'RZ-Pune',
    district: 'Pune',
    riskLevel: 'medium',
    riskScore: 45,
    activeCasesCount: 44,
    dominantDisease: 'Foot & Mouth Disease (FMD)',
    hotspotVillages: ['Baramati Rural', 'Jejuri', 'Indapur Border'],
    quarantineStatus: 'Under Watch',
    lastUpdated: '2026-09-08 10:30 AM',
    ringVaccinationStatus: 'Surveillance intensified, 18,000 doses reserved',
  },
  {
    id: 'RZ-Raigad',
    district: 'Raigad',
    riskLevel: 'low',
    riskScore: 38,
    activeCasesCount: 6,
    dominantDisease: 'Black Quarter (BQ)',
    hotspotVillages: ['Alibag', 'Mahad', 'Pen'],
    quarantineStatus: 'Normal',
    lastUpdated: '2026-09-08 11:05 AM',
    ringVaccinationStatus: 'Prophylactic monsoon drive completed',
  },
  {
    id: 'RZ-Ratnagiri',
    district: 'Ratnagiri',
    riskLevel: 'low',
    riskScore: 26,
    activeCasesCount: 4,
    dominantDisease: 'Brucellosis',
    hotspotVillages: ['Chiplun', 'Guhagar', 'Khed'],
    quarantineStatus: 'Normal',
    lastUpdated: '2026-09-08 11:35 AM',
    ringVaccinationStatus: 'Konkan division surveillance normal',
  },
  {
    id: 'RZ-Sangli',
    district: 'Sangli',
    riskLevel: 'medium',
    riskScore: 55,
    activeCasesCount: 19,
    dominantDisease: 'Foot & Mouth Disease (FMD)',
    hotspotVillages: ['Miraj East', 'Walwa Belt', 'Tasgaon'],
    quarantineStatus: 'Under Watch',
    lastUpdated: '2026-09-08 09:40 AM',
    ringVaccinationStatus: 'Monsoon prophylactic drive completed',
  },
  {
    id: 'RZ-Satara',
    district: 'Satara',
    riskLevel: 'low',
    riskScore: 25,
    activeCasesCount: 38,
    dominantDisease: 'Brucellosis',
    hotspotVillages: ['Malkapur (Karad West)', 'Wathar', 'Shirwal'],
    quarantineStatus: 'Normal',
    lastUpdated: '2026-09-08 11:45 AM',
    ringVaccinationStatus: 'Ring vaccination 94% complete',
  },
  {
    id: 'RZ-Sindhudurg',
    district: 'Sindhudurg',
    riskLevel: 'low',
    riskScore: 21,
    activeCasesCount: 3,
    dominantDisease: 'Parasitic Gastroenteritis',
    hotspotVillages: ['Kankavli', 'Kudal', 'Sawantwadi'],
    quarantineStatus: 'Normal',
    lastUpdated: '2026-09-08 11:25 AM',
    ringVaccinationStatus: 'Deworming and prophylactic coverage 96%',
  },
  {
    id: 'RZ-Solapur',
    district: 'Solapur',
    riskLevel: 'high',
    riskScore: 78,
    activeCasesCount: 26,
    dominantDisease: 'Haemorrhagic Septicaemia (HS)',
    hotspotVillages: ['Pandharpur South', 'Karmala', 'Madha'],
    quarantineStatus: 'Active',
    lastUpdated: '2026-09-08 08:50 AM',
    ringVaccinationStatus: '13,000 emergency doses deployed',
  },
  {
    id: 'RZ-Thane',
    district: 'Thane',
    riskLevel: 'low',
    riskScore: 32,
    activeCasesCount: 6,
    dominantDisease: 'Foot & Mouth Disease (FMD)',
    hotspotVillages: ['Bhiwandi', 'Kalyan', 'Murbad'],
    quarantineStatus: 'Normal',
    lastUpdated: '2026-09-08 10:50 AM',
    ringVaccinationStatus: 'Urban-rural fringe surveillance active',
  },
  {
    id: 'RZ-Wardha',
    district: 'Wardha',
    riskLevel: 'low',
    riskScore: 44,
    activeCasesCount: 8,
    dominantDisease: 'Black Quarter (BQ)',
    hotspotVillages: ['Arvi', 'Hinganghat', 'Deoli'],
    quarantineStatus: 'Normal',
    lastUpdated: '2026-09-08 10:15 AM',
    ringVaccinationStatus: 'Vidarbha division vaccination active',
  },
  {
    id: 'RZ-Washim',
    district: 'Washim',
    riskLevel: 'medium',
    riskScore: 57,
    activeCasesCount: 15,
    dominantDisease: 'Peste des Petits Ruminants (PPR)',
    hotspotVillages: ['Risod', 'Malegaon', 'Mangrulpir'],
    quarantineStatus: 'Under Watch',
    lastUpdated: '2026-09-08 09:25 AM',
    ringVaccinationStatus: 'Small ruminant immunization drive active',
  },
  {
    id: 'RZ-Yavatmal',
    district: 'Yavatmal',
    riskLevel: 'high',
    riskScore: 79,
    activeCasesCount: 29,
    dominantDisease: 'Lumpy Skin Disease (LSD)',
    hotspotVillages: ['Pusad', 'Umarkhed', 'Darwha'],
    quarantineStatus: 'Active',
    lastUpdated: '2026-09-08 07:45 AM',
    ringVaccinationStatus: '15,000 doses deployed; livestock transit paused',
  },
];

const INITIAL_VET_WORKLOAD: VetStaffWorkload[] = [
  {
    id: 'VET-101',
    name: 'Dr. Sunita Deshmukh',
    designation: 'Livestock Development Officer (LDO)',
    assignedDistrict: 'Satara',
    assignedTaluka: 'Khandala / Shirwal',
    assignedCases: 84,
    resolvedCases: 71,
    pendingCases: 13,
    activeTreatments: 9,
    capacityUtilization: 94,
    status: 'Overloaded',
    mobile: '9876543211',
  },
  {
    id: 'VET-102',
    name: 'Dr. Rajesh Gaikwad',
    designation: 'Veterinary Officer (VO)',
    assignedDistrict: 'Pune',
    assignedTaluka: 'Baramati Central',
    assignedCases: 92,
    resolvedCases: 78,
    pendingCases: 14,
    activeTreatments: 11,
    capacityUtilization: 92,
    status: 'Overloaded',
    mobile: '9876543212',
  },
  {
    id: 'VET-103',
    name: 'Dr. Meena Thorat',
    designation: 'Livestock Development Officer (LDO)',
    assignedDistrict: 'Sangli',
    assignedTaluka: 'Miraj Taluka',
    assignedCases: 64,
    resolvedCases: 56,
    pendingCases: 8,
    activeTreatments: 5,
    capacityUtilization: 72,
    status: 'Normal',
    mobile: '9876543213',
  },
  {
    id: 'VET-104',
    name: 'Dr. Prakash Chavan',
    designation: 'Veterinary Officer (VO)',
    assignedDistrict: 'Solapur',
    assignedTaluka: 'Pandharpur Block',
    assignedCases: 52,
    resolvedCases: 46,
    pendingCases: 6,
    activeTreatments: 4,
    capacityUtilization: 65,
    status: 'Normal',
    mobile: '9876543214',
  },
  {
    id: 'VET-105',
    name: 'Dr. Sanjay Patil',
    designation: 'Assistant Commissioner (Animal Husbandry)',
    assignedDistrict: 'Kolhapur',
    assignedTaluka: 'Karveer / Shirol',
    assignedCases: 74,
    resolvedCases: 66,
    pendingCases: 8,
    activeTreatments: 6,
    capacityUtilization: 78,
    status: 'Normal',
    mobile: '9876543215',
  },
  {
    id: 'VET-106',
    name: 'Dr. Nitin Kadam',
    designation: 'Livestock Development Officer (LDO)',
    assignedDistrict: 'Ahmednagar',
    assignedTaluka: 'Akole / Sangamner',
    assignedCases: 88,
    resolvedCases: 72,
    pendingCases: 16,
    activeTreatments: 12,
    capacityUtilization: 95,
    status: 'Overloaded',
    mobile: '9876543216',
  },
  {
    id: 'VET-107',
    name: 'Dr. Vandana Meshram',
    designation: 'Livestock Development Officer (LDO)',
    assignedDistrict: 'Nagpur',
    assignedTaluka: 'Hingna / Umred',
    assignedCases: 48,
    resolvedCases: 42,
    pendingCases: 6,
    activeTreatments: 3,
    capacityUtilization: 60,
    status: 'Normal',
    mobile: '9876543217',
  },
  {
    id: 'VET-108',
    name: 'Dr. Anant Rathod',
    designation: 'Veterinary Officer (VO)',
    assignedDistrict: 'Nanded',
    assignedTaluka: 'Biloli / Degloor',
    assignedCases: 86,
    resolvedCases: 69,
    pendingCases: 17,
    activeTreatments: 10,
    capacityUtilization: 93,
    status: 'Overloaded',
    mobile: '9876543218',
  },
  {
    id: 'VET-109',
    name: 'Dr. Swapnil Tayade',
    designation: 'Veterinary Officer (VO)',
    assignedDistrict: 'Amravati',
    assignedTaluka: 'Achalpur Block',
    assignedCases: 56,
    resolvedCases: 50,
    pendingCases: 6,
    activeTreatments: 4,
    capacityUtilization: 68,
    status: 'Normal',
    mobile: '9876543219',
  },
  {
    id: 'VET-110',
    name: 'Dr. Prashant Mule',
    designation: 'Livestock Development Officer (LDO)',
    assignedDistrict: 'Chhatrapati Sambhajinagar',
    assignedTaluka: 'Paithan Sector',
    assignedCases: 80,
    resolvedCases: 65,
    pendingCases: 15,
    activeTreatments: 9,
    capacityUtilization: 91,
    status: 'Overloaded',
    mobile: '9876543220',
  },
];

const INITIAL_LAB_SAMPLES: SharedLabSample[] = [
  {
    id: 'SMP-0001',
    caseId: 'CAS-1055',
    animalName: 'Sonu (Goat - Shirwal)',
    sampleType: 'Skin Scraping / Scab',
    collectionDate: '2026-09-01 10:30 AM',
    district: 'Satara',
    destinationLab: 'Western Regional Disease Diagnostic Lab (WRDDL, Pune)',
    status: 'in_transit',
    resultSummary: 'Orf Parapox PCR & bacterial culture requested.',
  },
  {
    id: 'SMP-0002',
    caseId: 'CAS-1060',
    animalName: 'Manik (Deoni Bull - Karad)',
    sampleType: 'Vesicular Epithelium & Serum',
    collectionDate: '2026-08-30 02:15 PM',
    district: 'Satara',
    destinationLab: 'ICAR-National Institute on FMD (NIFMD), Bhubaneswar',
    status: 'analyzing',
    resultSummary: 'Aphthovirus Serotype typing RT-PCR under process.',
  },
  {
    id: 'SMP-0003',
    caseId: 'CAS-1038',
    animalName: 'Rani (HF Cow - Baramati)',
    sampleType: 'Nodular Biopsy in Formalin',
    collectionDate: '2026-08-29 11:45 AM',
    district: 'Pune',
    destinationLab: 'State Disease Investigation Section (DIS, Aundh)',
    status: 'analyzing',
    resultSummary: 'Capripoxvirus DNA validation in progress.',
  },
  {
    id: 'SMP-0004',
    caseId: 'CAS-1030',
    animalName: 'Raja (Khillari Ox - Miraj)',
    sampleType: 'Blood Smear & Tracheal Swab',
    collectionDate: '2026-08-26 09:00 AM',
    district: 'Sangli',
    destinationLab: 'District Veterinary Polyclinic Lab, Sangli',
    status: 'completed',
    resultSummary: 'Pasteurella multocida Type B:2 confirmed.',
  },
  {
    id: 'SMP-0005',
    caseId: 'CAS-1035',
    animalName: 'Kalu (Bull - Akole)',
    sampleType: 'Serum & Scab Crust',
    collectionDate: '2026-09-02 01:30 PM',
    district: 'Ahmednagar',
    destinationLab: 'DIS Aundh, Pune',
    status: 'analyzing',
    resultSummary: 'LSDV Capripoxvirus PCR requested.',
  },
  {
    id: 'SMP-0006',
    caseId: 'CAS-1005',
    animalName: 'Heera (Cow - Biloli)',
    sampleType: 'Oral Swab & Vesicular Fluid',
    collectionDate: '2026-09-03 10:00 AM',
    district: 'Nanded',
    destinationLab: 'WRDDL Pune',
    status: 'in_transit',
    resultSummary: 'FMD Antigen Typing ELISA in transit.',
  },
  {
    id: 'SMP-0007',
    caseId: 'CAS-1010',
    animalName: 'Shambhu (Buffalo - Hingna)',
    sampleType: 'Whole Blood (EDTA) & Serum',
    collectionDate: '2026-08-31 03:00 PM',
    district: 'Nagpur',
    destinationLab: 'Regional Disease Diagnostic Lab (RDDL, Nagpur)',
    status: 'completed',
    resultSummary: 'Rose Bengal Plate Test (RBPT) positive for Brucella abortus.',
  },
];

const INITIAL_ADVISORIES: SharedAdvisory[] = [
  {
    id: 'ADV-801',
    title: 'Biosecurity Protocol & Ring Quarantine: Foot & Mouth Disease (FMD)',
    category: 'Disease Outbreak',
    district: 'Satara',
    content: 'Immediate ban on cloven-hoofed livestock movements across Karad-Shirwal transit corridor. Disinfect cattle sheds with 4% Sodium Carbonate or 1:1000 Potassium Permanganate. Ensure mandatory ring vaccination for all dairy cattle within 5 km perimeter.',
    severity: 'urgent',
    publishedDate: '2026-08-30 04:00 PM',
    issuedBy: 'Dr. Arvind Sharma (Joint Director, Animal Husbandry)',
    active: true,
  },
  {
    id: 'ADV-802',
    title: 'Monsoon Prophylaxis Advisory: Haemorrhagic Septicaemia (HS) & Black Quarter (BQ)',
    category: 'Seasonal Care',
    district: 'All Districts',
    content: 'With active monsoon precipitation across Western and Central Maharashtra, all livestock farmers must ensure annual combined HS-BQ inoculations before waterlogging occurs in low-lying grazing fields.',
    severity: 'high',
    publishedDate: '2026-08-20 10:00 AM',
    issuedBy: 'State Epidemiological Directorate, Pune',
    active: true,
  },
  {
    id: 'ADV-803',
    title: 'Lumpy Skin Disease (LSD) Vector Control & Mosquito Netting in Dairy Sheds',
    category: 'Biosecurity',
    district: 'Pune',
    content: 'Intensify fogging and neem-leaf smoke repellent around dairy sheds to reduce Stomoxys biting flies. Isolate any animal showing skin nodules immediately.',
    severity: 'normal',
    publishedDate: '2026-08-15 02:30 PM',
    issuedBy: 'District Veterinary Office, Pune Division',
    active: true,
  },
  {
    id: 'ADV-804',
    title: 'FMD Ring Vaccination Directive for Godavari River Basin',
    category: 'Vaccination Drive',
    district: 'Nanded',
    content: 'Emergency ring vaccination mandated across all villages within 10 km of Biloli and Degloor border blocks. Movement of untested cattle strictly prohibited.',
    severity: 'urgent',
    publishedDate: '2026-09-04 09:00 AM',
    issuedBy: 'District Animal Husbandry Officer, Nanded',
    active: true,
  },
  {
    id: 'ADV-805',
    title: 'Brucellosis Screening & Milk Pasteurization Standard in Marathwada Dairies',
    category: 'Biosecurity',
    district: 'Chhatrapati Sambhajinagar',
    content: 'Mandatory bulk milk ring testing across all cooperative collection centers. Farm workers must wear gloves during calving assistance.',
    severity: 'high',
    publishedDate: '2026-09-02 11:30 AM',
    issuedBy: 'Joint Director (Public Health & Zoonoses), Pune',
    active: true,
  },
];

const INITIAL_OUTBREAK_CLUSTERS: OutbreakCluster[] = [
  {
    id: 'CLUST-01',
    clusterName: 'Karad West FMD Index Cluster',
    district: 'Satara',
    taluka: 'Karad & Khandala Border',
    disease: 'Foot and Mouth Disease (FMD Type O)',
    riskLevel: 'critical',
    affectedLivestock: 28,
    transmissionRate: '+22% in last 48h',
    detectedDate: '2026-08-30',
    containmentRadiusKm: 5.0,
    containmentStatus: 'Ring Vaccination Active',
    leadOfficer: 'Dr. Sunita Deshmukh & DVO Satara',
  },
  {
    id: 'CLUST-02',
    clusterName: 'Baramati-Indapur LSD Pocket',
    district: 'Pune',
    taluka: 'Baramati Rural',
    disease: 'Lumpy Skin Disease (Capripoxvirus)',
    riskLevel: 'high',
    affectedLivestock: 19,
    transmissionRate: '+8% in last 48h',
    detectedDate: '2026-08-28',
    containmentRadiusKm: 3.5,
    containmentStatus: 'Field Investigation',
    leadOfficer: 'Dr. Rajesh Gaikwad',
  },
  {
    id: 'CLUST-03',
    clusterName: 'Miraj Riverbed HS Outbreak Watch',
    district: 'Sangli',
    taluka: 'Miraj East',
    disease: 'Haemorrhagic Septicaemia (HS)',
    riskLevel: 'high',
    affectedLivestock: 12,
    transmissionRate: 'Stabilized (0%)',
    detectedDate: '2026-08-25',
    containmentRadiusKm: 2.0,
    containmentStatus: 'Quarantine Enforced',
    leadOfficer: 'Dr. Meena Thorat',
  },
  {
    id: 'CLUST-04',
    clusterName: 'Biloli-Mudkhed FMD Spike',
    district: 'Nanded',
    taluka: 'Biloli Border',
    disease: 'Foot and Mouth Disease (FMD)',
    riskLevel: 'critical',
    affectedLivestock: 34,
    transmissionRate: '+31% in last 48h',
    detectedDate: '2026-09-02',
    containmentRadiusKm: 6.0,
    containmentStatus: 'Ring Vaccination Active',
    leadOfficer: 'Dr. Anant Rathod',
  },
  {
    id: 'CLUST-05',
    clusterName: 'Akole-Sangamner LSD Cluster',
    district: 'Ahmednagar',
    taluka: 'Akole North',
    disease: 'Lumpy Skin Disease (LSD)',
    riskLevel: 'critical',
    affectedLivestock: 38,
    transmissionRate: '+18% in last 48h',
    detectedDate: '2026-09-01',
    containmentRadiusKm: 5.5,
    containmentStatus: 'Ring Vaccination Active',
    leadOfficer: 'Dr. Nitin Kadam',
  },
];

// District Resource Allocation for ALL 36 Maharashtra Districts
export const INITIAL_RESOURCES: DistrictResourceAllocation[] = [
  { id: 'RES-01', district: 'Ahmednagar', assignedVets: 28, requiredVets: 35, vaccineStockVials: 45000, rapidTestKits: 1400, mobileDispensaries: 6, quarantineUnits: 8, status: 'Deficit' },
  { id: 'RES-02', district: 'Akola', assignedVets: 18, requiredVets: 18, vaccineStockVials: 26000, rapidTestKits: 900, mobileDispensaries: 3, quarantineUnits: 4, status: 'Adequate' },
  { id: 'RES-03', district: 'Amravati', assignedVets: 22, requiredVets: 22, vaccineStockVials: 32000, rapidTestKits: 1100, mobileDispensaries: 4, quarantineUnits: 5, status: 'Adequate' },
  { id: 'RES-04', district: 'Beed', assignedVets: 20, requiredVets: 26, vaccineStockVials: 30000, rapidTestKits: 1000, mobileDispensaries: 4, quarantineUnits: 6, status: 'Deficit' },
  { id: 'RES-05', district: 'Bhandara', assignedVets: 14, requiredVets: 14, vaccineStockVials: 20000, rapidTestKits: 750, mobileDispensaries: 3, quarantineUnits: 3, status: 'Adequate' },
  { id: 'RES-06', district: 'Buldhana', assignedVets: 21, requiredVets: 25, vaccineStockVials: 31000, rapidTestKits: 1050, mobileDispensaries: 4, quarantineUnits: 5, status: 'Deficit' },
  { id: 'RES-07', district: 'Chandrapur', assignedVets: 19, requiredVets: 18, vaccineStockVials: 28000, rapidTestKits: 950, mobileDispensaries: 4, quarantineUnits: 4, status: 'Surplus' },
  { id: 'RES-08', district: 'Chhatrapati Sambhajinagar', assignedVets: 26, requiredVets: 32, vaccineStockVials: 42000, rapidTestKits: 1350, mobileDispensaries: 6, quarantineUnits: 7, status: 'Deficit' },
  { id: 'RES-09', district: 'Dhule', assignedVets: 18, requiredVets: 20, vaccineStockVials: 27000, rapidTestKits: 900, mobileDispensaries: 3, quarantineUnits: 4, status: 'Deficit' },
  { id: 'RES-10', district: 'Gadchiroli', assignedVets: 16, requiredVets: 16, vaccineStockVials: 22000, rapidTestKits: 800, mobileDispensaries: 5, quarantineUnits: 3, status: 'Adequate' },
  { id: 'RES-11', district: 'Gondia', assignedVets: 14, requiredVets: 14, vaccineStockVials: 19000, rapidTestKits: 700, mobileDispensaries: 3, quarantineUnits: 3, status: 'Adequate' },
  { id: 'RES-12', district: 'Hingoli', assignedVets: 16, requiredVets: 18, vaccineStockVials: 24000, rapidTestKits: 850, mobileDispensaries: 3, quarantineUnits: 4, status: 'Deficit' },
  { id: 'RES-13', district: 'Jalgaon', assignedVets: 24, requiredVets: 28, vaccineStockVials: 36000, rapidTestKits: 1200, mobileDispensaries: 5, quarantineUnits: 6, status: 'Deficit' },
  { id: 'RES-14', district: 'Jalna', assignedVets: 19, requiredVets: 24, vaccineStockVials: 29000, rapidTestKits: 1000, mobileDispensaries: 4, quarantineUnits: 5, status: 'Deficit' },
  { id: 'RES-15', district: 'Kolhapur', assignedVets: 34, requiredVets: 32, vaccineStockVials: 58000, rapidTestKits: 1900, mobileDispensaries: 7, quarantineUnits: 8, status: 'Surplus' },
  { id: 'RES-16', district: 'Latur', assignedVets: 22, requiredVets: 26, vaccineStockVials: 34000, rapidTestKits: 1100, mobileDispensaries: 4, quarantineUnits: 6, status: 'Deficit' },
  { id: 'RES-17', district: 'Mumbai City', assignedVets: 8, requiredVets: 8, vaccineStockVials: 10000, rapidTestKits: 450, mobileDispensaries: 2, quarantineUnits: 2, status: 'Adequate' },
  { id: 'RES-18', district: 'Mumbai Suburban', assignedVets: 12, requiredVets: 12, vaccineStockVials: 15000, rapidTestKits: 600, mobileDispensaries: 3, quarantineUnits: 2, status: 'Adequate' },
  { id: 'RES-19', district: 'Nagpur', assignedVets: 32, requiredVets: 30, vaccineStockVials: 52000, rapidTestKits: 1800, mobileDispensaries: 6, quarantineUnits: 7, status: 'Surplus' },
  { id: 'RES-20', district: 'Nanded', assignedVets: 24, requiredVets: 34, vaccineStockVials: 38000, rapidTestKits: 1300, mobileDispensaries: 5, quarantineUnits: 8, status: 'Deficit' },
  { id: 'RES-21', district: 'Nandurbar', assignedVets: 17, requiredVets: 20, vaccineStockVials: 25000, rapidTestKits: 850, mobileDispensaries: 4, quarantineUnits: 4, status: 'Deficit' },
  { id: 'RES-22', district: 'Nashik', assignedVets: 36, requiredVets: 35, vaccineStockVials: 62000, rapidTestKits: 2100, mobileDispensaries: 7, quarantineUnits: 8, status: 'Surplus' },
  { id: 'RES-23', district: 'Osmanabad (Dharashiv)', assignedVets: 20, requiredVets: 25, vaccineStockVials: 30000, rapidTestKits: 1050, mobileDispensaries: 4, quarantineUnits: 6, status: 'Deficit' },
  { id: 'RES-24', district: 'Palghar', assignedVets: 18, requiredVets: 18, vaccineStockVials: 26000, rapidTestKits: 850, mobileDispensaries: 3, quarantineUnits: 4, status: 'Adequate' },
  { id: 'RES-25', district: 'Parbhani', assignedVets: 19, requiredVets: 24, vaccineStockVials: 29000, rapidTestKits: 950, mobileDispensaries: 4, quarantineUnits: 5, status: 'Deficit' },
  { id: 'RES-26', district: 'Pune', assignedVets: 42, requiredVets: 40, vaccineStockVials: 72000, rapidTestKits: 2500, mobileDispensaries: 9, quarantineUnits: 12, status: 'Surplus' },
  { id: 'RES-27', district: 'Raigad', assignedVets: 17, requiredVets: 16, vaccineStockVials: 24000, rapidTestKits: 800, mobileDispensaries: 3, quarantineUnits: 3, status: 'Surplus' },
  { id: 'RES-28', district: 'Ratnagiri', assignedVets: 16, requiredVets: 16, vaccineStockVials: 23000, rapidTestKits: 750, mobileDispensaries: 3, quarantineUnits: 3, status: 'Adequate' },
  { id: 'RES-29', district: 'Sangli', assignedVets: 26, requiredVets: 28, vaccineStockVials: 44000, rapidTestKits: 1400, mobileDispensaries: 5, quarantineUnits: 6, status: 'Deficit' },
  { id: 'RES-30', district: 'Satara', assignedVets: 35, requiredVets: 34, vaccineStockVials: 60000, rapidTestKits: 2000, mobileDispensaries: 7, quarantineUnits: 9, status: 'Surplus' },
  { id: 'RES-31', district: 'Sindhudurg', assignedVets: 14, requiredVets: 14, vaccineStockVials: 18000, rapidTestKits: 650, mobileDispensaries: 3, quarantineUnits: 3, status: 'Adequate' },
  { id: 'RES-32', district: 'Solapur', assignedVets: 28, requiredVets: 32, vaccineStockVials: 48000, rapidTestKits: 1500, mobileDispensaries: 6, quarantineUnits: 8, status: 'Deficit' },
  { id: 'RES-33', district: 'Thane', assignedVets: 20, requiredVets: 20, vaccineStockVials: 28000, rapidTestKits: 950, mobileDispensaries: 4, quarantineUnits: 4, status: 'Adequate' },
  { id: 'RES-34', district: 'Wardha', assignedVets: 16, requiredVets: 16, vaccineStockVials: 24000, rapidTestKits: 850, mobileDispensaries: 3, quarantineUnits: 4, status: 'Adequate' },
  { id: 'RES-35', district: 'Washim', assignedVets: 17, requiredVets: 18, vaccineStockVials: 25000, rapidTestKits: 880, mobileDispensaries: 3, quarantineUnits: 4, status: 'Deficit' },
  { id: 'RES-36', district: 'Yavatmal', assignedVets: 25, requiredVets: 32, vaccineStockVials: 39000, rapidTestKits: 1300, mobileDispensaries: 5, quarantineUnits: 7, status: 'Deficit' },
];

const INITIAL_ONE_HEALTH_METRICS: OneHealthMetric[] = [
  {
    id: 'OH-01',
    pillar: 'animal_health',
    title: 'Livestock Zoonotic Pathogen Index',
    metric: 'Brucella Seroprevalence: 1.2% in Bovines',
    status: 'optimal',
    details: 'Routine surveillance in bulk milk tanks across 36 district cooperative dairies.',
    sourceAgency: 'State Animal Husbandry Surveillance Network',
    lastSyncTime: '2026-09-08 08:00 AM',
  },
  {
    id: 'OH-02',
    pillar: 'public_health',
    title: 'Human Zoonotic Spillover Watch',
    metric: 'Zero Human Anthrax or Glanders Detected',
    status: 'optimal',
    details: 'Coordinated surveillance with Directorate of Health Services (IDSP Maharashtra).',
    sourceAgency: 'Integrated Disease Surveillance Programme (IDSP)',
    lastSyncTime: '2026-09-08 07:30 AM',
  },
  {
    id: 'OH-03',
    pillar: 'environmental_monitoring',
    title: 'River Basin Vector Density & Water Quality',
    metric: 'Krishna & Godavari Basin Mosquito Vector Surge (+24%)',
    status: 'warning',
    details: 'High post-monsoon stagnation favoring Culex and Stomoxys vectors in river floodplains.',
    sourceAgency: 'Maharashtra Pollution Control & Vector Ecology Unit',
    lastSyncTime: '2026-09-08 06:00 AM',
  },
];

const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'AUD-901',
    user: 'Dr. Arvind Sharma (Joint Director)',
    role: 'Officer',
    action: 'Broadcasted Urgent Biosecurity Advisory ADV-801 (FMD Satara)',
    module: 'Advisories',
    timestamp: '2026-08-30 04:02 PM',
    ipAddress: '10.142.12.84 (State HQ VPN)',
    status: 'Alert',
  },
  {
    id: 'AUD-902',
    user: 'Dr. Sunita Deshmukh (LDO)',
    role: 'Veterinarian',
    action: 'Escalated Critical Case CAS-1060 (Aphthovirus Index) to DVO Satara',
    module: 'Cases',
    timestamp: '2026-08-30 03:00 PM',
    ipAddress: '192.168.4.12 (Shirwal Field Station)',
    status: 'Alert',
  },
  {
    id: 'AUD-903',
    user: 'WRDDL Automated LIMS Gateway',
    role: 'Lab Admin',
    action: 'Synced Diagnostic Sample SMP-0002 status to "analyzing"',
    module: 'Dashboard',
    timestamp: '2026-08-30 06:15 PM',
    ipAddress: '172.16.88.5 (WRDDL Pune Gateway)',
    status: 'Success',
  },
  {
    id: 'AUD-904',
    user: 'Dr. Arvind Sharma (Joint Director)',
    role: 'Officer',
    action: 'Dispatched Emergency Vaccine Reallocation (15,000 FMD Vials) to Satara',
    module: 'Resources',
    timestamp: '2026-08-30 05:10 PM',
    ipAddress: '10.142.12.84 (State HQ VPN)',
    status: 'Success',
  },
  {
    id: 'AUD-905',
    user: 'IDSP Health Bridge Daemon',
    role: 'System',
    action: 'Periodic One-Health Zoonotic Telemetry Sync completed with zero spillover alerts',
    module: 'Dashboard',
    timestamp: '2026-09-08 06:00 AM',
    ipAddress: '127.0.0.1 (Internal Worker)',
    status: 'Success',
  },
];

const loadInitialData = (): OfficerStoreData => {
  try {
    const raw = localStorage.getItem(OFFICER_STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (
        parsed &&
        Array.isArray(parsed.cases) &&
        parsed.cases.length > 0 &&
        Array.isArray(parsed.districtStats) &&
        parsed.districtStats.length === MAHARASHTRA_DISTRICTS.length
      ) {
        return parsed;
      }
    }
  } catch (err) {
    console.error('Error loading officer store data:', err);
  }

  const defaultData: OfficerStoreData = {
    kpis: INITIAL_KPIS,
    cases: INITIAL_CASES,
    diseaseTrends: INITIAL_DISEASE_TRENDS,
    districtStats: INITIAL_DISTRICT_STATS,
    vaccinationProgress: INITIAL_VACCINATION_PROGRESS,
    monthlyReports: INITIAL_MONTHLY_REPORTS,
    diseaseCategories: INITIAL_DISEASE_CATEGORIES,
    riskZones: INITIAL_RISK_ZONES,
    vetWorkload: INITIAL_VET_WORKLOAD,
    labSamples: INITIAL_LAB_SAMPLES,
    advisories: INITIAL_ADVISORIES,
    outbreakClusters: INITIAL_OUTBREAK_CLUSTERS,
    resources: INITIAL_RESOURCES,
    oneHealthMetrics: INITIAL_ONE_HEALTH_METRICS,
    auditLogs: INITIAL_AUDIT_LOGS,
  };

  try {
    localStorage.setItem(OFFICER_STORE_KEY, JSON.stringify(defaultData));
  } catch {}

  return defaultData;
};

interface OfficerState extends OfficerStoreData {
  fetchOfficerData: () => Promise<void>;
  addAdvisory: (advisory: Omit<SharedAdvisory, 'id' | 'publishedDate' | 'active'>) => Promise<SharedAdvisory>;
  toggleAdvisoryActive: (id: string) => Promise<void>;
  updateDistrictRisk: (districtId: string, newRiskLevel: RiskLevel, newQuarantineStatus: DistrictRiskZone['quarantineStatus']) => void;
  reallocateResource: (districtId: string, updates: Partial<DistrictResourceAllocation>) => void;
  updateCaseStatus: (caseId: string, newStatus: SharedCase['status'], resolutionNotes?: string) => Promise<void>;
  resetToDefaults: () => void;
}

export const useOfficerStore = create<OfficerState>((set, get) => {
  const initial = loadInitialData();

  const persist = (data: Partial<OfficerStoreData>) => {
    try {
      const current = get();
      const payload: OfficerStoreData = {
        kpis: data.kpis || current.kpis,
        cases: data.cases || current.cases,
        diseaseTrends: data.diseaseTrends || current.diseaseTrends,
        districtStats: data.districtStats || current.districtStats,
        vaccinationProgress: data.vaccinationProgress || current.vaccinationProgress,
        monthlyReports: data.monthlyReports || current.monthlyReports,
        diseaseCategories: data.diseaseCategories || current.diseaseCategories,
        riskZones: data.riskZones || current.riskZones,
        vetWorkload: data.vetWorkload || current.vetWorkload,
        labSamples: data.labSamples || current.labSamples,
        advisories: data.advisories || current.advisories,
        outbreakClusters: data.outbreakClusters || current.outbreakClusters,
        resources: data.resources || current.resources,
        oneHealthMetrics: data.oneHealthMetrics || current.oneHealthMetrics,
        auditLogs: data.auditLogs || current.auditLogs,
      };
      localStorage.setItem(OFFICER_STORE_KEY, JSON.stringify(payload));
    } catch (err) {
      console.error('Error persisting officer data:', err);
    }
  };

  return {
    ...initial,

    fetchOfficerData: async () => {
      try {
        const [summaryRes, zonesRes, casesRes, advRes] = await Promise.allSettled([
          officerApi.getDashboardSummary(),
          officerApi.getGisRiskZones(),
          officerApi.getAllCases(),
          officerApi.getAdvisories(),
        ]);

        const updates: Partial<OfficerStoreData> = {};

        if (summaryRes.status === 'fulfilled' && summaryRes.value.success && summaryRes.value.data) {
          const data = summaryRes.value.data;
          if (data.kpis) updates.kpis = data.kpis;
          if (data.districtStats && data.districtStats.length > 0) updates.districtStats = data.districtStats;
          if (data.diseaseCategories && data.diseaseCategories.length > 0) updates.diseaseCategories = data.diseaseCategories;
          if (data.diseaseTrends && data.diseaseTrends.length > 0) updates.diseaseTrends = data.diseaseTrends;
        }

        if (zonesRes.status === 'fulfilled' && zonesRes.value.success && zonesRes.value.data && zonesRes.value.data.length > 0) {
          updates.riskZones = zonesRes.value.data;
        }

        if (casesRes.status === 'fulfilled' && casesRes.value.success && casesRes.value.data && casesRes.value.data.length > 0) {
          const mappedCases: SharedCase[] = casesRes.value.data.map((c: any) => ({
            id: c.caseNumber || c.id,
            animalId: c.animalId || 'anm_1',
            animalName: c.animalName || 'Livestock',
            species: (c.species || c.animalType || 'cow') as any,
            breed: c.breed || 'Indigenous',
            farmerName: c.farmerName || 'Farmer',
            farmerMobile: c.farmerMobile || '',
            village: c.village || 'Village',
            district: c.district || 'Satara',
            symptoms: Array.isArray(c.symptoms)
              ? c.symptoms
              : c.symptoms
              ? String(c.symptoms).split(',').map((s: string) => s.trim())
              : [],
            description: c.description || '',
            reportDate: c.reportDate ? String(c.reportDate).slice(0, 10) : new Date().toISOString().slice(0, 10),
            status: c.status || 'pending',
            priority: c.priority || 'routine',
            assignedVetName: c.assignedVetName || c.assignedDoctor || 'Dr. Sunita Deshmukh (LDO)',
            resolutionNotes: c.resolutionNotes || c.clinicalNotes || '',
            riskScore: c.riskScore,
            suspectedCondition: c.suspectedCondition,
            latitude: c.latitude,
            longitude: c.longitude,
          }));
          updates.cases = mappedCases;
        }

        if (advRes.status === 'fulfilled' && advRes.value.success && advRes.value.data && advRes.value.data.length > 0) {
          const mappedAdv: SharedAdvisory[] = advRes.value.data.map((a: any) => ({
            id: a.id,
            title: a.title,
            category: a.category || 'Disease Outbreak',
            district: a.district || 'All Districts',
            content: a.content || a.detailedGuidance || a.summary || '',
            publishedDate: a.publishedDate || (a.publishDate ? String(a.publishDate) : new Date().toISOString().slice(0, 10)),
            active: a.active !== undefined ? a.active : true,
            severity: a.severity || 'normal',
            issuedBy: a.issuedBy || a.source || 'Directorate of Animal Husbandry',
          }));
          updates.advisories = mappedAdv;
        }

        persist(updates);
        set(updates);
      } catch (err) {
        console.error('Failed to fetch officer data from backend:', err);
      }
    },

    addAdvisory: async (advisory) => {
      const now = new Date();
      const dateString = `${now.toISOString().split('T')[0]} ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
      let newAdv: SharedAdvisory = {
        ...advisory,
        id: `ADV-${Math.floor(100 + Math.random() * 900)}`,
        publishedDate: dateString,
        active: true,
      };

      try {
        const res = await officerApi.createAdvisory({
          title: advisory.title,
          category: advisory.category,
          district: advisory.district,
          content: advisory.content,
          severity: advisory.severity,
          issuedBy: advisory.issuedBy,
        });
        if (res.success && res.data) {
          newAdv = {
            id: res.data.id,
            title: res.data.title,
            category: res.data.category as any,
            district: res.data.district as any,
            content: res.data.content || advisory.content,
            publishedDate: res.data.publishedDate || dateString,
            active: res.data.active !== undefined ? res.data.active : true,
            severity: res.data.severity as any,
            issuedBy: res.data.issuedBy || advisory.issuedBy,
          };
        }
      } catch (err) {
        console.error('Advisory creation failed on backend, saving locally:', err);
      }

      const newAdvisories = [newAdv, ...get().advisories.filter((a) => a.id !== newAdv.id)];
      const newAudit: AuditLogEntry = {
        id: `AUD-${Date.now().toString().slice(-4)}`,
        user: advisory.issuedBy || 'Officer Admin',
        role: 'Officer',
        action: `Issued Advisory: "${advisory.title}" for ${advisory.district}`,
        module: 'Advisories',
        timestamp: dateString,
        ipAddress: '10.142.12.84 (State HQ)',
        status: 'Success',
      };
      const newLogs = [newAudit, ...get().auditLogs];

      persist({ advisories: newAdvisories, auditLogs: newLogs });
      set({ advisories: newAdvisories, auditLogs: newLogs });
      return newAdv;
    },

    toggleAdvisoryActive: async (id) => {
      const updated = get().advisories.map((a) => (a.id === id ? { ...a, active: !a.active } : a));
      persist({ advisories: updated });
      set({ advisories: updated });

      try {
        await officerApi.toggleAdvisory(id);
      } catch (err) {
        console.error('Failed to toggle advisory on backend:', err);
      }
    },

    updateDistrictRisk: (districtId, newRiskLevel, newQuarantineStatus) => {
      const updated = get().riskZones.map((z) =>
        z.id === districtId
          ? {
              ...z,
              riskLevel: newRiskLevel,
              quarantineStatus: newQuarantineStatus,
              lastUpdated: 'Just now',
            }
          : z
      );
      persist({ riskZones: updated });
      set({ riskZones: updated });
    },

    reallocateResource: (districtId, updates) => {
      const updated = get().resources.map((r) =>
        r.id === districtId
          ? {
              ...r,
              ...updates,
            }
          : r
      );
      persist({ resources: updated });
      set({ resources: updated });
    },

    updateCaseStatus: async (caseId, newStatus, resolutionNotes) => {
      const updatedCases = get().cases.map((c) =>
        c.id === caseId
          ? {
              ...c,
              status: newStatus,
              resolutionNotes: resolutionNotes || c.resolutionNotes,
            }
          : c
      );

      const activeCount = updatedCases.filter((c) => c.status === 'pending' || c.status === 'under_review' || c.status === 'escalated').length;
      const highRiskCount = updatedCases.filter((c) => c.priority === 'critical').length;
      const resolvedCount = updatedCases.filter((c) => c.status === 'resolved').length;

      const newKpis = {
        ...get().kpis,
        activeCases: activeCount,
        highRiskCases: highRiskCount,
        resolvedCases: resolvedCount,
      };

      persist({ cases: updatedCases, kpis: newKpis });
      set({ cases: updatedCases, kpis: newKpis });

      try {
        await caseApi.updateStatus(caseId, newStatus, resolutionNotes);
      } catch (err) {
        console.error('Failed to update case status on backend:', err);
      }
    },

    resetToDefaults: () => {
      try {
        localStorage.removeItem(OFFICER_STORE_KEY);
      } catch {}
      const defaultData: OfficerStoreData = {
        kpis: INITIAL_KPIS,
        cases: INITIAL_CASES,
        diseaseTrends: INITIAL_DISEASE_TRENDS,
        districtStats: INITIAL_DISTRICT_STATS,
        vaccinationProgress: INITIAL_VACCINATION_PROGRESS,
        monthlyReports: INITIAL_MONTHLY_REPORTS,
        diseaseCategories: INITIAL_DISEASE_CATEGORIES,
        riskZones: INITIAL_RISK_ZONES,
        vetWorkload: INITIAL_VET_WORKLOAD,
        labSamples: INITIAL_LAB_SAMPLES,
        advisories: INITIAL_ADVISORIES,
        outbreakClusters: INITIAL_OUTBREAK_CLUSTERS,
        resources: INITIAL_RESOURCES,
        oneHealthMetrics: INITIAL_ONE_HEALTH_METRICS,
        auditLogs: INITIAL_AUDIT_LOGS,
      };
      set(defaultData);
    },
  };
});
