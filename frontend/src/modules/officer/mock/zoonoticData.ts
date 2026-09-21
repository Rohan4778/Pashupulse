import { MAHARASHTRA_DISTRICTS, MaharashtraDistrict, MAHARASHTRA_DISTRICTS_METADATA } from '../../../shared/constants/maharashtraDistricts';

export type ZoonoticDiseaseType = 'Rabies' | 'Brucellosis' | 'Avian Influenza';
export type ZoonoticRiskLevel = 'LOW' | 'MEDIUM' | 'HIGH';

export interface ZoonoticDiseaseSummary {
  id: string;
  name: ZoonoticDiseaseType;
  scientificName: string;
  primaryReservoir: string;
  transmissionMode: string;
  animalCases: number;
  activeOutbreaks: number;
  affectedAreas: string[];
  humanExposures: number;
  humanRiskScore: number; // 0 - 100
  riskLevel: ZoonoticRiskLevel;
  symptomsInAnimals: string[];
  humanTransmissionRiskDescription: string;
  recommendedInterventions: string[];
  vaccinationCoveragePercent: number;
  quarantineZonesCount: number;
}

export interface ZoonoticDistrictRecord {
  id: string;
  district: MaharashtraDistrict;
  division: string;
  rabiesCases: number;
  brucellosisCases: number;
  avianInfluenzaCases: number;
  totalAnimalCases: number;
  affectedAreas: string[];
  humanRiskScore: number; // 0 - 100
  riskLevel: ZoonoticRiskLevel;
  humanExposuresReported: number;
  prophylaxisCompletedPercent: number;
  surveillanceStatus: 'Quarantine Enforcement' | 'Ring Vaccination' | 'Active Surveillance' | 'Normal Monitoring';
  jointTeamDispatched: boolean;
  lastUpdated: string;
}

export interface DiseaseTrendPoint {
  month: string;
  rabies: number;
  brucellosis: number;
  avianInfluenza: number;
  totalCases: number;
}

export interface HumanRiskTrendPoint {
  month: string;
  humanRiskScore: number;
  humanExposures: number;
  idspAlertsIssued: number;
}

export interface DistrictDistributionPoint {
  district: string;
  rabies: number;
  brucellosis: number;
  avianInfluenza: number;
  humanRiskScore: number;
  riskLevel: ZoonoticRiskLevel;
}

// 1. Primary Disease Summaries for Rabies, Brucellosis, and Avian Influenza
export const ZOONOTIC_DISEASE_SUMMARIES: ZoonoticDiseaseSummary[] = [
  {
    id: 'zoo-rabies',
    name: 'Rabies',
    scientificName: 'Rabies lyssavirus (Rhabdoviridae)',
    primaryReservoir: 'Feral Canines, Jackals, Bats & Infected Livestock',
    transmissionMode: 'Bite/scratch saliva inoculation & mucosal contamination',
    animalCases: 84,
    activeOutbreaks: 8,
    affectedAreas: ['Pune (Haveli, Khed)', 'Ahmednagar (Rahuri)', 'Nanded (Degloor)', 'Solapur (Pandharpur)', 'Satara (Karad)', 'Yavatmal (Pusad)', 'Beed (Georai)'],
    humanExposures: 52,
    humanRiskScore: 84,
    riskLevel: 'HIGH',
    symptomsInAnimals: ['Hyper-salivation', 'Aggression / Paralytic stupor', 'Hydrophobia', 'Bizarre vocalization', 'Loss of fear'],
    humanTransmissionRiskDescription: 'Extremely high case fatality rate (near 100%) once clinical symptoms appear. Urgent Post-Exposure Prophylaxis (PEP) with RIG required.',
    recommendedInterventions: [
      'Mass anti-rabies vaccination ring (70%+ target canine coverage)',
      'Immediate PEP administration for bite victims at local Primary Health Centers',
      'Canine birth control & stray dog quarantine in containment pockets',
      'Community advisory on avoiding contact with suspected disoriented animals',
    ],
    vaccinationCoveragePercent: 68,
    quarantineZonesCount: 7,
  },
  {
    id: 'zoo-brucellosis',
    name: 'Brucellosis',
    scientificName: 'Brucella abortus / Brucella melitensis',
    primaryReservoir: 'Bovine (Cattle, Buffalo) & Small Ruminants (Goats, Sheep)',
    transmissionMode: 'Unpasteurized raw milk ingestion, placenta/aborted fetus fluid contact',
    animalCases: 142,
    activeOutbreaks: 12,
    affectedAreas: ['Ahmednagar (Sangamner, Akole)', 'Jalgaon (Raver)', 'Kolhapur (Shirol)', 'Chhatrapati Sambhajinagar (Paithan)', 'Pune (Baramati)', 'Latur (Udgir)'],
    humanExposures: 68,
    humanRiskScore: 72,
    riskLevel: 'HIGH',
    symptomsInAnimals: ['Late-term third-trimester abortion storms', 'Placentitis & retained fetal membranes', 'Orchitis in bulls', 'Hygroma in joints'],
    humanTransmissionRiskDescription: 'Causes undulating fever, chronic arthralgia, endocarditis, and severe occupational debilitation among dairy farmers and abattoir workers.',
    recommendedInterventions: [
      'Universal calf-hood Brucella S19 / RB51 strain ring vaccination',
      'Mandatory personal protective equipment (PPE) for farm workers during calving',
      'Strict milk pasteurization surveillance across dairy collection chilling centers',
      'Serological screening (RBPT & iELISA) with segregation of reactor cattle',
    ],
    vaccinationCoveragePercent: 74,
    quarantineZonesCount: 9,
  },
  {
    id: 'zoo-avian-flu',
    name: 'Avian Influenza',
    scientificName: 'Highly Pathogenic Avian Influenza H5N1 / H5N8',
    primaryReservoir: 'Migratory Waterfowl, Backyard Poultry & Commercial Broilers',
    transmissionMode: 'Inhalation of dry feces aerosols, direct bird handling, contaminated feed/water',
    animalCases: 196,
    activeOutbreaks: 5,
    affectedAreas: ['Nanded (Biloli, Mudkhed)', 'Nagpur (Hingna)', 'Amravati (Achalpur)', 'Solapur (Ujani Wetland Belt)', 'Buldhana (Malkapur)'],
    humanExposures: 24,
    humanRiskScore: 65,
    riskLevel: 'MEDIUM',
    symptomsInAnimals: ['Sudden massive flock mortality (>70%)', 'Cyanosis of comb & wattle', 'Edema of head/eyes', 'Drop in egg production', 'Greenish watery diarrhea'],
    humanTransmissionRiskDescription: 'Potential cross-species mutation with severe acute respiratory distress in poultry handlers. Monitored under national pandemic watch.',
    recommendedInterventions: [
      '1km infected zone bio-secure culling & safe carcass deep-burial protocols',
      '10km surveillance ring poultry movement moratorium and weekly tracheal swab testing',
      'Prophylactic Oseltamivir (Tamiflu) stockpiling for rapid cullers and poultry farmers',
      'Wild wetland bird roosting site buffer monitoring with state forest department',
    ],
    vaccinationCoveragePercent: 52,
    quarantineZonesCount: 5,
  },
];

// Helper to generate realistic data for all 36 districts
const generateAllDistrictRecords = (): ZoonoticDistrictRecord[] => {
  const baseData: Record<string, Partial<ZoonoticDistrictRecord>> = {
    Ahmednagar: { rabiesCases: 8, brucellosisCases: 22, avianInfluenzaCases: 4, humanRiskScore: 88, riskLevel: 'HIGH', humanExposuresReported: 16, surveillanceStatus: 'Quarantine Enforcement', jointTeamDispatched: true, affectedAreas: ['Sangamner', 'Akole', 'Rahuri'] },
    Akola: { rabiesCases: 3, brucellosisCases: 5, avianInfluenzaCases: 6, humanRiskScore: 54, riskLevel: 'MEDIUM', humanExposuresReported: 4, surveillanceStatus: 'Active Surveillance', jointTeamDispatched: false, affectedAreas: ['Balapur', 'Patur'] },
    Amravati: { rabiesCases: 1, brucellosisCases: 3, avianInfluenzaCases: 26, humanRiskScore: 68, riskLevel: 'MEDIUM', humanExposuresReported: 6, surveillanceStatus: 'Quarantine Enforcement', jointTeamDispatched: true, affectedAreas: ['Achalpur', 'Morshi'] },
    Beed: { rabiesCases: 6, brucellosisCases: 14, avianInfluenzaCases: 8, humanRiskScore: 76, riskLevel: 'HIGH', humanExposuresReported: 9, surveillanceStatus: 'Quarantine Enforcement', jointTeamDispatched: true, affectedAreas: ['Georai', 'Majalgaon'] },
    Bhandara: { rabiesCases: 1, brucellosisCases: 2, avianInfluenzaCases: 0, humanRiskScore: 32, riskLevel: 'LOW', humanExposuresReported: 1, surveillanceStatus: 'Normal Monitoring', jointTeamDispatched: false, affectedAreas: ['Tumsar', 'Mohadi'] },
    Buldhana: { rabiesCases: 4, brucellosisCases: 8, avianInfluenzaCases: 12, humanRiskScore: 68, riskLevel: 'MEDIUM', humanExposuresReported: 5, surveillanceStatus: 'Quarantine Enforcement', jointTeamDispatched: true, affectedAreas: ['Malkapur', 'Chikhli'] },
    Chandrapur: { rabiesCases: 2, brucellosisCases: 3, avianInfluenzaCases: 0, humanRiskScore: 48, riskLevel: 'MEDIUM', humanExposuresReported: 3, surveillanceStatus: 'Active Surveillance', jointTeamDispatched: false, affectedAreas: ['Warora', 'Bhadravati'] },
    'Chhatrapati Sambhajinagar': { rabiesCases: 5, brucellosisCases: 18, avianInfluenzaCases: 8, humanRiskScore: 82, riskLevel: 'HIGH', humanExposuresReported: 11, surveillanceStatus: 'Quarantine Enforcement', jointTeamDispatched: true, affectedAreas: ['Paithan', 'Gangapur', 'Vaijapur'] },
    Dhule: { rabiesCases: 3, brucellosisCases: 6, avianInfluenzaCases: 2, humanRiskScore: 58, riskLevel: 'MEDIUM', humanExposuresReported: 4, surveillanceStatus: 'Active Surveillance', jointTeamDispatched: false, affectedAreas: ['Sakri', 'Shirpur'] },
    Gadchiroli: { rabiesCases: 1, brucellosisCases: 1, avianInfluenzaCases: 0, humanRiskScore: 35, riskLevel: 'LOW', humanExposuresReported: 1, surveillanceStatus: 'Normal Monitoring', jointTeamDispatched: false, affectedAreas: ['Chamorshi', 'Armori'] },
    Gondia: { rabiesCases: 0, brucellosisCases: 1, avianInfluenzaCases: 0, humanRiskScore: 28, riskLevel: 'LOW', humanExposuresReported: 0, surveillanceStatus: 'Normal Monitoring', jointTeamDispatched: false, affectedAreas: ['Tirora', 'Goregaon'] },
    Hingoli: { rabiesCases: 3, brucellosisCases: 7, avianInfluenzaCases: 2, humanRiskScore: 62, riskLevel: 'MEDIUM', humanExposuresReported: 4, surveillanceStatus: 'Active Surveillance', jointTeamDispatched: false, affectedAreas: ['Kalamnuri', 'Basmath'] },
    Jalgaon: { rabiesCases: 4, brucellosisCases: 9, avianInfluenzaCases: 6, humanRiskScore: 62, riskLevel: 'MEDIUM', humanExposuresReported: 7, surveillanceStatus: 'Active Surveillance', jointTeamDispatched: false, affectedAreas: ['Raver', 'Bhusawal', 'Chopda'] },
    Jalna: { rabiesCases: 5, brucellosisCases: 11, avianInfluenzaCases: 4, humanRiskScore: 74, riskLevel: 'HIGH', humanExposuresReported: 8, surveillanceStatus: 'Ring Vaccination', jointTeamDispatched: true, affectedAreas: ['Ambad', 'Partur'] },
    Kolhapur: { rabiesCases: 3, brucellosisCases: 5, avianInfluenzaCases: 0, humanRiskScore: 48, riskLevel: 'MEDIUM', humanExposuresReported: 5, surveillanceStatus: 'Active Surveillance', jointTeamDispatched: false, affectedAreas: ['Shirol', 'Karvir', 'Hatkanangle'] },
    Latur: { rabiesCases: 4, brucellosisCases: 12, avianInfluenzaCases: 2, humanRiskScore: 70, riskLevel: 'HIGH', humanExposuresReported: 7, surveillanceStatus: 'Quarantine Enforcement', jointTeamDispatched: true, affectedAreas: ['Ausa', 'Nilanga', 'Udgir'] },
    'Mumbai City': { rabiesCases: 2, brucellosisCases: 0, avianInfluenzaCases: 0, humanRiskScore: 18, riskLevel: 'LOW', humanExposuresReported: 2, surveillanceStatus: 'Normal Monitoring', jointTeamDispatched: false, affectedAreas: ['Colaba', 'Byculla'] },
    'Mumbai Suburban': { rabiesCases: 3, brucellosisCases: 0, avianInfluenzaCases: 0, humanRiskScore: 22, riskLevel: 'LOW', humanExposuresReported: 3, surveillanceStatus: 'Normal Monitoring', jointTeamDispatched: false, affectedAreas: ['Bandra', 'Andheri'] },
    Nagpur: { rabiesCases: 1, brucellosisCases: 3, avianInfluenzaCases: 0, humanRiskScore: 30, riskLevel: 'LOW', humanExposuresReported: 2, surveillanceStatus: 'Normal Monitoring', jointTeamDispatched: false, affectedAreas: ['Hingna', 'Katol'] },
    Nanded: { rabiesCases: 6, brucellosisCases: 7, avianInfluenzaCases: 54, humanRiskScore: 90, riskLevel: 'HIGH', humanExposuresReported: 14, surveillanceStatus: 'Quarantine Enforcement', jointTeamDispatched: true, affectedAreas: ['Biloli', 'Degloor', 'Mudkhed'] },
    Nandurbar: { rabiesCases: 2, brucellosisCases: 4, avianInfluenzaCases: 0, humanRiskScore: 56, riskLevel: 'MEDIUM', humanExposuresReported: 3, surveillanceStatus: 'Active Surveillance', jointTeamDispatched: false, affectedAreas: ['Navapur', 'Shahada'] },
    Nashik: { rabiesCases: 3, brucellosisCases: 6, avianInfluenzaCases: 2, humanRiskScore: 50, riskLevel: 'MEDIUM', humanExposuresReported: 5, surveillanceStatus: 'Active Surveillance', jointTeamDispatched: false, affectedAreas: ['Sinnar', 'Niphad'] },
    'Osmanabad (Dharashiv)': { rabiesCases: 5, brucellosisCases: 12, avianInfluenzaCases: 4, humanRiskScore: 78, riskLevel: 'HIGH', humanExposuresReported: 8, surveillanceStatus: 'Quarantine Enforcement', jointTeamDispatched: true, affectedAreas: ['Tuljapur', 'Omerga'] },
    Palghar: { rabiesCases: 2, brucellosisCases: 2, avianInfluenzaCases: 0, humanRiskScore: 46, riskLevel: 'MEDIUM', humanExposuresReported: 2, surveillanceStatus: 'Active Surveillance', jointTeamDispatched: false, affectedAreas: ['Dahanu', 'Jawhar'] },
    Parbhani: { rabiesCases: 4, brucellosisCases: 11, avianInfluenzaCases: 3, humanRiskScore: 75, riskLevel: 'HIGH', humanExposuresReported: 7, surveillanceStatus: 'Ring Vaccination', jointTeamDispatched: true, affectedAreas: ['Gangakhed', 'Jintur'] },
    Pune: { rabiesCases: 11, brucellosisCases: 12, avianInfluenzaCases: 2, humanRiskScore: 76, riskLevel: 'HIGH', humanExposuresReported: 15, surveillanceStatus: 'Ring Vaccination', jointTeamDispatched: true, affectedAreas: ['Haveli', 'Khed', 'Baramati'] },
    Raigad: { rabiesCases: 2, brucellosisCases: 1, avianInfluenzaCases: 0, humanRiskScore: 38, riskLevel: 'LOW', humanExposuresReported: 2, surveillanceStatus: 'Normal Monitoring', jointTeamDispatched: false, affectedAreas: ['Alibag', 'Mahad'] },
    Ratnagiri: { rabiesCases: 1, brucellosisCases: 1, avianInfluenzaCases: 0, humanRiskScore: 26, riskLevel: 'LOW', humanExposuresReported: 1, surveillanceStatus: 'Normal Monitoring', jointTeamDispatched: false, affectedAreas: ['Chiplun', 'Guhagar'] },
    Sangli: { rabiesCases: 4, brucellosisCases: 8, avianInfluenzaCases: 1, humanRiskScore: 55, riskLevel: 'MEDIUM', humanExposuresReported: 5, surveillanceStatus: 'Active Surveillance', jointTeamDispatched: false, affectedAreas: ['Miraj East', 'Walwa'] },
    Satara: { rabiesCases: 4, brucellosisCases: 5, avianInfluenzaCases: 0, humanRiskScore: 32, riskLevel: 'LOW', humanExposuresReported: 3, surveillanceStatus: 'Normal Monitoring', jointTeamDispatched: false, affectedAreas: ['Karad', 'Phaltan', 'Shirwal'] },
    Sindhudurg: { rabiesCases: 1, brucellosisCases: 0, avianInfluenzaCases: 0, humanRiskScore: 21, riskLevel: 'LOW', humanExposuresReported: 1, surveillanceStatus: 'Normal Monitoring', jointTeamDispatched: false, affectedAreas: ['Kankavli', 'Kudal'] },
    Solapur: { rabiesCases: 7, brucellosisCases: 8, avianInfluenzaCases: 18, humanRiskScore: 78, riskLevel: 'HIGH', humanExposuresReported: 11, surveillanceStatus: 'Quarantine Enforcement', jointTeamDispatched: true, affectedAreas: ['Pandharpur', 'Karmala', 'Madha'] },
    Thane: { rabiesCases: 2, brucellosisCases: 1, avianInfluenzaCases: 0, humanRiskScore: 32, riskLevel: 'LOW', humanExposuresReported: 2, surveillanceStatus: 'Normal Monitoring', jointTeamDispatched: false, affectedAreas: ['Bhiwandi', 'Kalyan'] },
    Wardha: { rabiesCases: 2, brucellosisCases: 2, avianInfluenzaCases: 0, humanRiskScore: 44, riskLevel: 'MEDIUM', humanExposuresReported: 2, surveillanceStatus: 'Active Surveillance', jointTeamDispatched: false, affectedAreas: ['Arvi', 'Hinganghat'] },
    Washim: { rabiesCases: 3, brucellosisCases: 5, avianInfluenzaCases: 2, humanRiskScore: 57, riskLevel: 'MEDIUM', humanExposuresReported: 3, surveillanceStatus: 'Active Surveillance', jointTeamDispatched: false, affectedAreas: ['Risod', 'Malegaon'] },
    Yavatmal: { rabiesCases: 6, brucellosisCases: 13, avianInfluenzaCases: 5, humanRiskScore: 79, riskLevel: 'HIGH', humanExposuresReported: 9, surveillanceStatus: 'Quarantine Enforcement', jointTeamDispatched: true, affectedAreas: ['Pusad', 'Umarkhed'] },
  };

  return MAHARASHTRA_DISTRICTS.map((dist, idx) => {
    const meta = MAHARASHTRA_DISTRICTS_METADATA[dist];
    const item = baseData[dist] || {};
    const rabies = item.rabiesCases ?? 2;
    const bruc = item.brucellosisCases ?? 3;
    const avian = item.avianInfluenzaCases ?? 0;
    const total = rabies + bruc + avian;
    const riskScore = item.humanRiskScore ?? 45;
    const riskLevel = item.riskLevel ?? (riskScore >= 70 ? 'HIGH' : riskScore >= 40 ? 'MEDIUM' : 'LOW');

    return {
      id: `z-dist-${String(idx + 1).padStart(2, '0')}`,
      district: dist,
      division: meta.division,
      rabiesCases: rabies,
      brucellosisCases: bruc,
      avianInfluenzaCases: avian,
      totalAnimalCases: total,
      affectedAreas: item.affectedAreas || [meta.headquarters],
      humanRiskScore: riskScore,
      riskLevel: riskLevel,
      humanExposuresReported: item.humanExposuresReported ?? Math.round(total * 0.4),
      prophylaxisCompletedPercent: 90 + (idx % 10),
      surveillanceStatus: item.surveillanceStatus || 'Active Surveillance',
      jointTeamDispatched: item.jointTeamDispatched ?? (riskLevel === 'HIGH'),
      lastUpdated: 'Today, 10:00 AM',
    };
  });
};

// 2. Complete District-Level Surveillance Records for all 36 Districts
export const ZOONOTIC_DISTRICT_DATA: ZoonoticDistrictRecord[] = generateAllDistrictRecords();

// 3. Multi-month Time-Series Data for Charts
export const ZOONOTIC_DISEASE_TREND_DATA: DiseaseTrendPoint[] = [
  { month: 'Apr', rabies: 28, brucellosis: 48, avianInfluenza: 22, totalCases: 98 },
  { month: 'May', rabies: 36, brucellosis: 58, avianInfluenza: 38, totalCases: 132 },
  { month: 'Jun', rabies: 48, brucellosis: 74, avianInfluenza: 65, totalCases: 187 },
  { month: 'Jul', rabies: 62, brucellosis: 98, avianInfluenza: 110, totalCases: 270 },
  { month: 'Aug', rabies: 74, brucellosis: 122, avianInfluenza: 154, totalCases: 350 },
  { month: 'Sep (Current)', rabies: 84, brucellosis: 142, avianInfluenza: 196, totalCases: 422 },
];

export const ZOONOTIC_HUMAN_RISK_TREND_DATA: HumanRiskTrendPoint[] = [
  { month: 'Apr', humanRiskScore: 48, humanExposures: 44, idspAlertsIssued: 12 },
  { month: 'May', humanRiskScore: 54, humanExposures: 58, idspAlertsIssued: 18 },
  { month: 'Jun', humanRiskScore: 61, humanExposures: 76, idspAlertsIssued: 27 },
  { month: 'Jul', humanRiskScore: 68, humanExposures: 94, idspAlertsIssued: 38 },
  { month: 'Aug', humanRiskScore: 74, humanExposures: 118, idspAlertsIssued: 49 },
  { month: 'Sep (Current)', humanRiskScore: 78, humanExposures: 144, idspAlertsIssued: 56 },
];

export const ZOONOTIC_DISTRICT_DISTRIBUTION: DistrictDistributionPoint[] = ZOONOTIC_DISTRICT_DATA.map((d) => ({
  district: d.district,
  rabies: d.rabiesCases,
  brucellosis: d.brucellosisCases,
  avianInfluenza: d.avianInfluenzaCases,
  humanRiskScore: d.humanRiskScore,
  riskLevel: d.riskLevel,
}));

export const calculateZoonoticRiskLevel = (humanRiskScore: number): ZoonoticRiskLevel => {
  if (humanRiskScore >= 70) return 'HIGH';
  if (humanRiskScore >= 40) return 'MEDIUM';
  return 'LOW';
};

export const getZoonoticMetricsSummary = () => {
  const totalAnimalCases = ZOONOTIC_DISTRICT_DATA.reduce((sum, d) => sum + d.totalAnimalCases, 0);
  const highRiskDistricts = ZOONOTIC_DISTRICT_DATA.filter((d) => d.riskLevel === 'HIGH').length;
  const mediumRiskDistricts = ZOONOTIC_DISTRICT_DATA.filter((d) => d.riskLevel === 'MEDIUM').length;
  const lowRiskDistricts = ZOONOTIC_DISTRICT_DATA.filter((d) => d.riskLevel === 'LOW').length;
  const totalHumanExposures = ZOONOTIC_DISTRICT_DATA.reduce((sum, d) => sum + d.humanExposuresReported, 0);
  const avgHumanRiskScore = Math.round(
    ZOONOTIC_DISTRICT_DATA.reduce((sum, d) => sum + d.humanRiskScore, 0) / ZOONOTIC_DISTRICT_DATA.length
  );

  return {
    totalAnimalCases,
    highRiskDistricts,
    mediumRiskDistricts,
    lowRiskDistricts,
    totalHumanExposures,
    avgHumanRiskScore,
  };
};
