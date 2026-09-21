export type AlertType =
  | 'High Disease Risk'
  | 'Low Vaccination Coverage'
  | 'Increase In Disease Reports';

export type AlertSeverity = 'RED' | 'YELLOW' | 'GREEN';

export interface EarlyWarningAlert {
  id: string;
  title: string;
  district: string;
  date: string;
  severity: AlertSeverity;
  alertType: AlertType;
  triggerCondition: string;
  metricValue: string;
  affectedSpecies: string;
  pathogen: string;
  recommendation: string;
  actionStatus: 'Active' | 'Under Action' | 'Resolved';
}

export const EARLY_WARNING_ALERTS: EarlyWarningAlert[] = [
  {
    id: 'ewa-01',
    title: 'Surge in Contagious Lumpy Skin Lesions Across Dairy Clusters',
    district: 'Ahmednagar',
    date: '08 Sep 2026',
    severity: 'RED',
    alertType: 'Increase In Disease Reports',
    triggerCondition: 'Weekly case reports exceeded 300% of the baseline statistical threshold (>35 cases/week).',
    metricValue: '+185% Spike (38 Active Cases)',
    affectedSpecies: 'Cattle & Indigenous Dairy Breeds',
    pathogen: 'Lumpy Skin Disease Virus (LSDV)',
    recommendation: 'Mobilize emergency veterinary mobile teams immediately; enforce 5km radius ring-vaccination and ban cattle market gatherings.',
    actionStatus: 'Active',
  },
  {
    id: 'ewa-02',
    title: 'Critical FMD Vaccine Coverage Deficit in Rural Talukas',
    district: 'Nanded',
    date: '07 Sep 2026',
    severity: 'RED',
    alertType: 'Low Vaccination Coverage',
    triggerCondition: 'Booster immunization coverage dropped below critical 75% herd immunity threshold in 4 blocks.',
    metricValue: '72% Coverage (8,400 Cattle Unprotected)',
    affectedSpecies: 'Bovine (Cattle & Buffalo)',
    pathogen: 'Foot & Mouth Disease (FMD)',
    recommendation: 'Dispatch 10,000 FMD vaccine doses immediately and organize compulsory block-level door-to-door vaccination camps.',
    actionStatus: 'Active',
  },
  {
    id: 'ewa-03',
    title: 'Multi-Village Foot & Mouth Epidemic Risk Triggered',
    district: 'Solapur',
    date: '07 Sep 2026',
    severity: 'RED',
    alertType: 'High Disease Risk',
    triggerCondition: 'Composite epidemiological index crossed 75 with high livestock density and severe vector humidity.',
    metricValue: 'Risk Index: 82/100 (Critical Hazard)',
    affectedSpecies: 'Cattle, Buffalo & Small Ruminants',
    pathogen: 'Foot & Mouth Disease (FMD)',
    recommendation: 'Enact immediate quarantine cordon around Mangalwedha block and issue mandatory dairy disinfection advisories.',
    actionStatus: 'Under Action',
  },
  {
    id: 'ewa-04',
    title: 'Emerging Hemorrhagic Septicemia Symptoms Post-Monsoon Inundation',
    district: 'Jalgaon',
    date: '06 Sep 2026',
    severity: 'YELLOW',
    alertType: 'Increase In Disease Reports',
    triggerCondition: 'Cluster of 19 respiratory distress and throat swelling reports logged within 7 days.',
    metricValue: '19 Cases Reported (+65% over 14d)',
    affectedSpecies: 'Buffalo & Heavy Draught Cattle',
    pathogen: 'Hemorrhagic Septicemia (HS)',
    recommendation: 'Alert all local veterinary dispensaries to initiate early prophylactic antibiotic treatment and monitor low-lying grazing lands.',
    actionStatus: 'Active',
  },
  {
    id: 'ewa-05',
    title: 'PPR Vaccination Gap in Migratory Sheep & Goat Flocks',
    district: 'Chhatrapati Sambhajinagar',
    date: '05 Sep 2026',
    severity: 'YELLOW',
    alertType: 'Low Vaccination Coverage',
    triggerCondition: 'Peste des Petits Ruminants vaccination audit revealed 76% coverage among pastoral goat herds.',
    metricValue: '76% Coverage (Needs ≥85% for PPR)',
    affectedSpecies: 'Goats & Sheep',
    pathogen: 'Peste des Petits Ruminants (PPR)',
    recommendation: 'Coordinate with nomadic pastoralist leaders to conduct targeted mobile PPR vaccination drives along transit routes.',
    actionStatus: 'Active',
  },
  {
    id: 'ewa-06',
    title: 'Elevated Vector Stress & Moderate Transmission Likelihood',
    district: 'Pune',
    date: '05 Sep 2026',
    severity: 'YELLOW',
    alertType: 'High Disease Risk',
    triggerCondition: 'Weather stations recorded high humidity (84%) combined with moderate active case reports (14 cases).',
    metricValue: 'Risk Index: 58/100 (Watch Level)',
    affectedSpecies: 'Dairy Cattle & Crossbred Herds',
    pathogen: 'Bovine Ephemeral Fever & FMD',
    recommendation: 'Advise farmers to apply anti-fly shed sprays and conduct weekly surveillance at milk collection hubs.',
    actionStatus: 'Under Action',
  },
  {
    id: 'ewa-07',
    title: 'Sporadic Black Quarter Reports in Sub-Taluka Clusters',
    district: 'Amravati',
    date: '04 Sep 2026',
    severity: 'YELLOW',
    alertType: 'Increase In Disease Reports',
    triggerCondition: '12 sporadic lameness and fever cases reported from 3 adjoining village panchayats.',
    metricValue: '12 Cases (Cluster Watch)',
    affectedSpecies: 'Young Cattle (6 months - 2 years)',
    pathogen: 'Black Quarter (BQ)',
    recommendation: 'Verify booster vaccine coverage for young calves and restrict communal grazing near waterlogged pastures.',
    actionStatus: 'Active',
  },
  {
    id: 'ewa-08',
    title: 'Stable Baseline Surveillance & High Herd Immunity',
    district: 'Satara',
    date: '03 Sep 2026',
    severity: 'GREEN',
    alertType: 'High Disease Risk',
    triggerCondition: 'Low case incidence (<5 cases/month) with high biosecurity audit compliance (85/100).',
    metricValue: 'Risk Index: 22/100 (Safe Baseline)',
    affectedSpecies: 'All Livestock Categories',
    pathogen: 'Endemic Pathogens Controlled',
    recommendation: 'Continue routine passive case monitoring and schedule standard quarterly livestock census audits.',
    actionStatus: 'Resolved',
  },
  {
    id: 'ewa-09',
    title: 'Target Surpassed in Annual Mass Immunization Drive',
    district: 'Kolhapur',
    date: '02 Sep 2026',
    severity: 'GREEN',
    alertType: 'Low Vaccination Coverage',
    triggerCondition: 'Achieved 96% comprehensive vaccination coverage across all livestock dispensaries.',
    metricValue: '96% Vaccination Coverage (Optimal)',
    affectedSpecies: 'Bovine, Caprine, Ovine',
    pathogen: 'Multiple (FMD, HS, BQ, Anthrax)',
    recommendation: 'Maintain cold-chain inventory reserves and document district best practices for state veterinary circular.',
    actionStatus: 'Resolved',
  },
  {
    id: 'ewa-10',
    title: 'Zero Abnormal Spike in Disease Telemetry Records',
    district: 'Nagpur',
    date: '01 Sep 2026',
    severity: 'GREEN',
    alertType: 'Increase In Disease Reports',
    triggerCondition: 'All weekly veterinary health logs remained well below historical threshold levels (6 cases).',
    metricValue: '6 Cases (Normalized Baseline)',
    affectedSpecies: 'Dairy & Draught Livestock',
    pathogen: 'No Active Epidemic Threats',
    recommendation: 'Maintain standard diagnostic sample collections at slaughterhouses and transit check-posts.',
    actionStatus: 'Resolved',
  },
];

