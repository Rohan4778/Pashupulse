import { MaharashtraDistrict } from '../../../shared/constants/maharashtraDistricts';

export type RiskLevel = 'Low' | 'Medium' | 'High';

export interface DistrictRiskRecord {
  id: string;
  district: MaharashtraDistrict;
  state: string;
  biosecurityScore: number; // 0 - 100 (Higher is safer)
  weatherRisk: 'Low' | 'Moderate' | 'High' | 'Severe'; // Vector breeding/heat humidity
  weatherRiskScore: number; // 0 - 100 (Higher is more dangerous)
  livestockDensity: number; // animals / sq km
  diseaseReports: number; // active cases/symptoms reported in past 30 days
  dominantPathogen: string;
  vaccinationCoverage: number; // percentage
  quarantineZones: number;
  totalLivestockPopulation: number;
  lastUpdated: string;
}

export interface CalculatedDistrictRisk extends DistrictRiskRecord {
  compositeRiskScore: number; // 0 - 100
  riskLevel: RiskLevel;
  primaryRiskFactor: string;
  recommendedAction: string;
}

// Complete Maharashtra District Risk Dataset (All 36 Districts)
export const DISTRICT_RISK_DATA: DistrictRiskRecord[] = [
  {
    id: 'dist-01',
    district: 'Ahmednagar',
    state: 'Maharashtra',
    biosecurityScore: 42,
    weatherRisk: 'Severe',
    weatherRiskScore: 88,
    livestockDensity: 560,
    diseaseReports: 38,
    dominantPathogen: 'Lumpy Skin Disease (LSD)',
    vaccinationCoverage: 74,
    quarantineZones: 4,
    totalLivestockPopulation: 1890000,
    lastUpdated: 'Today, 09:15 AM',
  },
  {
    id: 'dist-02',
    district: 'Akola',
    state: 'Maharashtra',
    biosecurityScore: 62,
    weatherRisk: 'Moderate',
    weatherRiskScore: 54,
    livestockDensity: 370,
    diseaseReports: 14,
    dominantPathogen: 'Peste des Petits Ruminants (PPR)',
    vaccinationCoverage: 86,
    quarantineZones: 1,
    totalLivestockPopulation: 820000,
    lastUpdated: 'Today, 10:20 AM',
  },
  {
    id: 'dist-03',
    district: 'Amravati',
    state: 'Maharashtra',
    biosecurityScore: 64,
    weatherRisk: 'Moderate',
    weatherRiskScore: 52,
    livestockDensity: 360,
    diseaseReports: 12,
    dominantPathogen: 'Black Quarter (BQ)',
    vaccinationCoverage: 87,
    quarantineZones: 1,
    totalLivestockPopulation: 950000,
    lastUpdated: 'Today, 10:45 AM',
  },
  {
    id: 'dist-04',
    district: 'Beed',
    state: 'Maharashtra',
    biosecurityScore: 46,
    weatherRisk: 'High',
    weatherRiskScore: 76,
    livestockDensity: 480,
    diseaseReports: 28,
    dominantPathogen: 'Haemorrhagic Septicaemia (HS)',
    vaccinationCoverage: 78,
    quarantineZones: 2,
    totalLivestockPopulation: 1240000,
    lastUpdated: 'Today, 08:30 AM',
  },
  {
    id: 'dist-05',
    district: 'Bhandara',
    state: 'Maharashtra',
    biosecurityScore: 79,
    weatherRisk: 'Low',
    weatherRiskScore: 32,
    livestockDensity: 290,
    diseaseReports: 7,
    dominantPathogen: 'Foot & Mouth Disease (FMD)',
    vaccinationCoverage: 91,
    quarantineZones: 0,
    totalLivestockPopulation: 580000,
    lastUpdated: 'Today, 11:15 AM',
  },
  {
    id: 'dist-06',
    district: 'Buldhana',
    state: 'Maharashtra',
    biosecurityScore: 55,
    weatherRisk: 'High',
    weatherRiskScore: 68,
    livestockDensity: 420,
    diseaseReports: 22,
    dominantPathogen: 'Lumpy Skin Disease (LSD)',
    vaccinationCoverage: 80,
    quarantineZones: 2,
    totalLivestockPopulation: 1100000,
    lastUpdated: 'Today, 09:45 AM',
  },
  {
    id: 'dist-07',
    district: 'Chandrapur',
    state: 'Maharashtra',
    biosecurityScore: 71,
    weatherRisk: 'Moderate',
    weatherRiskScore: 48,
    livestockDensity: 310,
    diseaseReports: 9,
    dominantPathogen: 'Anthrax (Symptomatic Surveillance)',
    vaccinationCoverage: 89,
    quarantineZones: 1,
    totalLivestockPopulation: 760000,
    lastUpdated: 'Today, 10:05 AM',
  },
  {
    id: 'dist-08',
    district: 'Chhatrapati Sambhajinagar',
    state: 'Maharashtra',
    biosecurityScore: 45,
    weatherRisk: 'High',
    weatherRiskScore: 82,
    livestockDensity: 510,
    diseaseReports: 31,
    dominantPathogen: 'Lumpy Skin Disease (LSD)',
    vaccinationCoverage: 76,
    quarantineZones: 3,
    totalLivestockPopulation: 1470000,
    lastUpdated: 'Today, 07:30 AM',
  },
  {
    id: 'dist-09',
    district: 'Dhule',
    state: 'Maharashtra',
    biosecurityScore: 66,
    weatherRisk: 'Moderate',
    weatherRiskScore: 58,
    livestockDensity: 390,
    diseaseReports: 15,
    dominantPathogen: 'Foot & Mouth Disease (FMD)',
    vaccinationCoverage: 84,
    quarantineZones: 1,
    totalLivestockPopulation: 920000,
    lastUpdated: 'Today, 09:00 AM',
  },
  {
    id: 'dist-10',
    district: 'Gadchiroli',
    state: 'Maharashtra',
    biosecurityScore: 76,
    weatherRisk: 'Low',
    weatherRiskScore: 35,
    livestockDensity: 210,
    diseaseReports: 5,
    dominantPathogen: 'Haemorrhagic Septicaemia (HS)',
    vaccinationCoverage: 88,
    quarantineZones: 0,
    totalLivestockPopulation: 640000,
    lastUpdated: 'Today, 11:30 AM',
  },
  {
    id: 'dist-11',
    district: 'Gondia',
    state: 'Maharashtra',
    biosecurityScore: 81,
    weatherRisk: 'Low',
    weatherRiskScore: 28,
    livestockDensity: 280,
    diseaseReports: 4,
    dominantPathogen: 'Black Quarter (BQ)',
    vaccinationCoverage: 93,
    quarantineZones: 0,
    totalLivestockPopulation: 510000,
    lastUpdated: 'Today, 11:50 AM',
  },
  {
    id: 'dist-12',
    district: 'Hingoli',
    state: 'Maharashtra',
    biosecurityScore: 58,
    weatherRisk: 'Moderate',
    weatherRiskScore: 62,
    livestockDensity: 410,
    diseaseReports: 18,
    dominantPathogen: 'Peste des Petits Ruminants (PPR)',
    vaccinationCoverage: 82,
    quarantineZones: 1,
    totalLivestockPopulation: 730000,
    lastUpdated: 'Today, 08:40 AM',
  },
  {
    id: 'dist-13',
    district: 'Jalgaon',
    state: 'Maharashtra',
    biosecurityScore: 58,
    weatherRisk: 'High',
    weatherRiskScore: 72,
    livestockDensity: 440,
    diseaseReports: 19,
    dominantPathogen: 'Haemorrhagic Septicaemia (HS)',
    vaccinationCoverage: 83,
    quarantineZones: 2,
    totalLivestockPopulation: 1280000,
    lastUpdated: 'Today, 08:15 AM',
  },
  {
    id: 'dist-14',
    district: 'Jalna',
    state: 'Maharashtra',
    biosecurityScore: 52,
    weatherRisk: 'High',
    weatherRiskScore: 74,
    livestockDensity: 460,
    diseaseReports: 25,
    dominantPathogen: 'Foot & Mouth Disease (FMD)',
    vaccinationCoverage: 79,
    quarantineZones: 2,
    totalLivestockPopulation: 980000,
    lastUpdated: 'Today, 09:20 AM',
  },
  {
    id: 'dist-15',
    district: 'Kolhapur',
    state: 'Maharashtra',
    biosecurityScore: 90,
    weatherRisk: 'Low',
    weatherRiskScore: 20,
    livestockDensity: 340,
    diseaseReports: 4,
    dominantPathogen: 'Black Quarter (BQ)',
    vaccinationCoverage: 96,
    quarantineZones: 0,
    totalLivestockPopulation: 1120000,
    lastUpdated: 'Today, 11:00 AM',
  },
  {
    id: 'dist-16',
    district: 'Latur',
    state: 'Maharashtra',
    biosecurityScore: 54,
    weatherRisk: 'High',
    weatherRiskScore: 70,
    livestockDensity: 450,
    diseaseReports: 21,
    dominantPathogen: 'Brucellosis',
    vaccinationCoverage: 81,
    quarantineZones: 2,
    totalLivestockPopulation: 1040000,
    lastUpdated: 'Today, 09:50 AM',
  },
  {
    id: 'dist-17',
    district: 'Mumbai City',
    state: 'Maharashtra',
    biosecurityScore: 92,
    weatherRisk: 'Low',
    weatherRiskScore: 18,
    livestockDensity: 80,
    diseaseReports: 2,
    dominantPathogen: 'Canine Rabies Ring Surveillance',
    vaccinationCoverage: 98,
    quarantineZones: 0,
    totalLivestockPopulation: 45000,
    lastUpdated: 'Today, 11:55 AM',
  },
  {
    id: 'dist-18',
    district: 'Mumbai Suburban',
    state: 'Maharashtra',
    biosecurityScore: 88,
    weatherRisk: 'Low',
    weatherRiskScore: 22,
    livestockDensity: 120,
    diseaseReports: 3,
    dominantPathogen: 'Equine / Companion Zoonoses',
    vaccinationCoverage: 96,
    quarantineZones: 0,
    totalLivestockPopulation: 85000,
    lastUpdated: 'Today, 11:40 AM',
  },
  {
    id: 'dist-19',
    district: 'Nagpur',
    state: 'Maharashtra',
    biosecurityScore: 82,
    weatherRisk: 'Low',
    weatherRiskScore: 30,
    livestockDensity: 320,
    diseaseReports: 6,
    dominantPathogen: 'Brucellosis',
    vaccinationCoverage: 93,
    quarantineZones: 0,
    totalLivestockPopulation: 890000,
    lastUpdated: 'Today, 11:20 AM',
  },
  {
    id: 'dist-20',
    district: 'Nanded',
    state: 'Maharashtra',
    biosecurityScore: 40,
    weatherRisk: 'Severe',
    weatherRiskScore: 90,
    livestockDensity: 530,
    diseaseReports: 34,
    dominantPathogen: 'Foot & Mouth Disease (FMD)',
    vaccinationCoverage: 72,
    quarantineZones: 3,
    totalLivestockPopulation: 1540000,
    lastUpdated: 'Today, 06:50 AM',
  },
  {
    id: 'dist-21',
    district: 'Nandurbar',
    state: 'Maharashtra',
    biosecurityScore: 60,
    weatherRisk: 'Moderate',
    weatherRiskScore: 56,
    livestockDensity: 350,
    diseaseReports: 13,
    dominantPathogen: 'Peste des Petits Ruminants (PPR)',
    vaccinationCoverage: 84,
    quarantineZones: 1,
    totalLivestockPopulation: 780000,
    lastUpdated: 'Today, 09:10 AM',
  },
  {
    id: 'dist-22',
    district: 'Nashik',
    state: 'Maharashtra',
    biosecurityScore: 72,
    weatherRisk: 'Moderate',
    weatherRiskScore: 50,
    livestockDensity: 380,
    diseaseReports: 11,
    dominantPathogen: 'Peste des Petits Ruminants (PPR)',
    vaccinationCoverage: 88,
    quarantineZones: 1,
    totalLivestockPopulation: 1310000,
    lastUpdated: 'Today, 10:10 AM',
  },
  {
    id: 'dist-23',
    district: 'Osmanabad (Dharashiv)',
    state: 'Maharashtra',
    biosecurityScore: 48,
    weatherRisk: 'High',
    weatherRiskScore: 78,
    livestockDensity: 470,
    diseaseReports: 27,
    dominantPathogen: 'Haemorrhagic Septicaemia (HS)',
    vaccinationCoverage: 77,
    quarantineZones: 2,
    totalLivestockPopulation: 1180000,
    lastUpdated: 'Today, 08:25 AM',
  },
  {
    id: 'dist-24',
    district: 'Palghar',
    state: 'Maharashtra',
    biosecurityScore: 74,
    weatherRisk: 'Moderate',
    weatherRiskScore: 46,
    livestockDensity: 300,
    diseaseReports: 8,
    dominantPathogen: 'Foot & Mouth Disease (FMD)',
    vaccinationCoverage: 90,
    quarantineZones: 0,
    totalLivestockPopulation: 690000,
    lastUpdated: 'Today, 10:35 AM',
  },
  {
    id: 'dist-25',
    district: 'Parbhani',
    state: 'Maharashtra',
    biosecurityScore: 51,
    weatherRisk: 'High',
    weatherRiskScore: 75,
    livestockDensity: 460,
    diseaseReports: 23,
    dominantPathogen: 'Lumpy Skin Disease (LSD)',
    vaccinationCoverage: 80,
    quarantineZones: 2,
    totalLivestockPopulation: 990000,
    lastUpdated: 'Today, 08:55 AM',
  },
  {
    id: 'dist-26',
    district: 'Pune',
    state: 'Maharashtra',
    biosecurityScore: 78,
    weatherRisk: 'Moderate',
    weatherRiskScore: 45,
    livestockDensity: 420,
    diseaseReports: 14,
    dominantPathogen: 'Foot & Mouth Disease (FMD)',
    vaccinationCoverage: 91,
    quarantineZones: 1,
    totalLivestockPopulation: 1420000,
    lastUpdated: 'Today, 10:30 AM',
  },
  {
    id: 'dist-27',
    district: 'Raigad',
    state: 'Maharashtra',
    biosecurityScore: 77,
    weatherRisk: 'Low',
    weatherRiskScore: 38,
    livestockDensity: 270,
    diseaseReports: 6,
    dominantPathogen: 'Black Quarter (BQ)',
    vaccinationCoverage: 92,
    quarantineZones: 0,
    totalLivestockPopulation: 620000,
    lastUpdated: 'Today, 11:05 AM',
  },
  {
    id: 'dist-28',
    district: 'Ratnagiri',
    state: 'Maharashtra',
    biosecurityScore: 84,
    weatherRisk: 'Low',
    weatherRiskScore: 26,
    livestockDensity: 230,
    diseaseReports: 4,
    dominantPathogen: 'Brucellosis',
    vaccinationCoverage: 95,
    quarantineZones: 0,
    totalLivestockPopulation: 540000,
    lastUpdated: 'Today, 11:35 AM',
  },
  {
    id: 'dist-29',
    district: 'Sangli',
    state: 'Maharashtra',
    biosecurityScore: 68,
    weatherRisk: 'Moderate',
    weatherRiskScore: 55,
    livestockDensity: 390,
    diseaseReports: 16,
    dominantPathogen: 'Foot & Mouth Disease (FMD)',
    vaccinationCoverage: 85,
    quarantineZones: 1,
    totalLivestockPopulation: 1050000,
    lastUpdated: 'Today, 09:40 AM',
  },
  {
    id: 'dist-30',
    district: 'Satara',
    state: 'Maharashtra',
    biosecurityScore: 85,
    weatherRisk: 'Low',
    weatherRiskScore: 25,
    livestockDensity: 310,
    diseaseReports: 5,
    dominantPathogen: 'Brucellosis',
    vaccinationCoverage: 94,
    quarantineZones: 0,
    totalLivestockPopulation: 980000,
    lastUpdated: 'Today, 11:45 AM',
  },
  {
    id: 'dist-31',
    district: 'Sindhudurg',
    state: 'Maharashtra',
    biosecurityScore: 89,
    weatherRisk: 'Low',
    weatherRiskScore: 21,
    livestockDensity: 190,
    diseaseReports: 3,
    dominantPathogen: 'Parasitic Gastroenteritis',
    vaccinationCoverage: 96,
    quarantineZones: 0,
    totalLivestockPopulation: 410000,
    lastUpdated: 'Today, 11:25 AM',
  },
  {
    id: 'dist-32',
    district: 'Solapur',
    state: 'Maharashtra',
    biosecurityScore: 49,
    weatherRisk: 'High',
    weatherRiskScore: 78,
    livestockDensity: 490,
    diseaseReports: 26,
    dominantPathogen: 'Haemorrhagic Septicaemia (HS)',
    vaccinationCoverage: 81,
    quarantineZones: 2,
    totalLivestockPopulation: 1650000,
    lastUpdated: 'Today, 08:50 AM',
  },
  {
    id: 'dist-33',
    district: 'Thane',
    state: 'Maharashtra',
    biosecurityScore: 83,
    weatherRisk: 'Low',
    weatherRiskScore: 32,
    livestockDensity: 290,
    diseaseReports: 6,
    dominantPathogen: 'Foot & Mouth Disease (FMD)',
    vaccinationCoverage: 92,
    quarantineZones: 0,
    totalLivestockPopulation: 610000,
    lastUpdated: 'Today, 10:50 AM',
  },
  {
    id: 'dist-34',
    district: 'Wardha',
    state: 'Maharashtra',
    biosecurityScore: 75,
    weatherRisk: 'Moderate',
    weatherRiskScore: 44,
    livestockDensity: 330,
    diseaseReports: 8,
    dominantPathogen: 'Black Quarter (BQ)',
    vaccinationCoverage: 90,
    quarantineZones: 0,
    totalLivestockPopulation: 680000,
    lastUpdated: 'Today, 10:15 AM',
  },
  {
    id: 'dist-35',
    district: 'Washim',
    state: 'Maharashtra',
    biosecurityScore: 61,
    weatherRisk: 'Moderate',
    weatherRiskScore: 57,
    livestockDensity: 380,
    diseaseReports: 15,
    dominantPathogen: 'Peste des Petits Ruminants (PPR)',
    vaccinationCoverage: 85,
    quarantineZones: 1,
    totalLivestockPopulation: 750000,
    lastUpdated: 'Today, 09:25 AM',
  },
  {
    id: 'dist-36',
    district: 'Yavatmal',
    state: 'Maharashtra',
    biosecurityScore: 50,
    weatherRisk: 'High',
    weatherRiskScore: 79,
    livestockDensity: 470,
    diseaseReports: 29,
    dominantPathogen: 'Lumpy Skin Disease (LSD)',
    vaccinationCoverage: 77,
    quarantineZones: 3,
    totalLivestockPopulation: 1390000,
    lastUpdated: 'Today, 07:45 AM',
  },
];

/**
 * Deterministic, rule-based epidemiological risk index calculation:
 * - Disease Reports (40% weight): High active cases strongly indicate immediate transmission
 * - Biosecurity Deficit (25% weight): (100 - biosecurityScore)
 * - Weather Risk (20% weight): Temperature/humidity/vector stress factor
 * - Livestock Density (15% weight): High crowding accelerates cross-shed contamination
 */
export function calculateDistrictRisk(record: DistrictRiskRecord): CalculatedDistrictRisk {
  // 1. Normalized factor calculations (0 - 100 scales)
  // Max expected monthly reports normalized at 40
  const diseaseFactor = Math.min(100, (record.diseaseReports / 40) * 100);
  
  // Inverted biosecurity: lower biosecurity = higher vulnerability
  const biosecurityVulnerability = 100 - record.biosecurityScore;
  
  // Weather risk score
  const weatherFactor = record.weatherRiskScore;
  
  // Density factor normalized at 600 animals/km²
  const densityFactor = Math.min(100, (record.livestockDensity / 600) * 100);

  // 2. Weighted Rule-based Formula
  const rawScore =
    diseaseFactor * 0.40 +
    biosecurityVulnerability * 0.25 +
    weatherFactor * 0.20 +
    densityFactor * 0.15;

  const compositeRiskScore = Math.round(Math.max(0, Math.min(100, rawScore)));

  // 3. Rule-based Risk Level Categorization
  let riskLevel: RiskLevel = 'Low';
  let primaryRiskFactor = '';
  let recommendedAction = '';

  if (compositeRiskScore >= 70 || record.diseaseReports >= 25 || record.biosecurityScore < 50) {
    riskLevel = 'High';
    if (record.diseaseReports >= 25) {
      primaryRiskFactor = 'Active Outbreak Cluster Spike';
      recommendedAction = 'Deploy Mobile Vet Rapid Response Team & Enforce Ring-Vaccination within 5km radius';
    } else if (record.biosecurityScore < 50) {
      primaryRiskFactor = 'Critical Farm Biosecurity Deficit';
      recommendedAction = 'Issue mandatory disinfection protocols and restrict inter-taluka livestock markets';
    } else {
      primaryRiskFactor = 'Vector Stress & High Animal Density';
      recommendedAction = 'Implement targeted vector spraying and intensive daily clinical surveillance';
    }
  } else if (compositeRiskScore >= 45 || record.diseaseReports >= 10 || record.biosecurityScore < 75) {
    riskLevel = 'Medium';
    if (record.weatherRiskScore >= 70) {
      primaryRiskFactor = 'Weather-Induced Vector Vulnerability';
      recommendedAction = 'Alert block dispensaries for early symptom triage & monitor water bodies';
    } else if (record.diseaseReports >= 10) {
      primaryRiskFactor = 'Emerging Sporadic Case Reports';
      recommendedAction = 'Accelerate booster vaccination drives and inspect dairy collection centers';
    } else {
      primaryRiskFactor = 'Moderate Biosecurity Gaps';
      recommendedAction = 'Distribute farmer biosecurity advisory notices through village panchayats';
    }
  } else {
    riskLevel = 'Low';
    primaryRiskFactor = 'Stable Baseline Surveillance';
    recommendedAction = 'Maintain routine quarterly vaccination drives and passive case monitoring';
  }

  return {
    ...record,
    compositeRiskScore,
    riskLevel,
    primaryRiskFactor,
    recommendedAction,
  };
}

export function getAllCalculatedDistrictRisks(): CalculatedDistrictRisk[] {
  return DISTRICT_RISK_DATA.map(calculateDistrictRisk).sort(
    (a, b) => b.compositeRiskScore - a.compositeRiskScore
  );
}
