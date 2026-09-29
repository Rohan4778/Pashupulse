import {
  DistrictName,
  RiskLevel,
  SurveillanceCaseStatus,
  CaseUrgency,
  SharedCase,
  SharedLabSample,
  SharedAdvisory,
} from '../../../shared/types';

export type { DistrictName, RiskLevel, SurveillanceCaseStatus, CaseUrgency, SharedCase, SharedLabSample, SharedAdvisory };

export interface OfficerKPIs {
  totalCases: number;
  activeCases: number;
  highRiskCases: number;
  resolvedCases: number;
  vaccinationCoveragePercent: number;
  pendingLabReports: number;
}

export interface DiseaseTrendDataPoint {
  month: string;
  fmd: number;
  lumpySkin: number;
  ppr: number;
  bq: number;
  hs: number;
}

export interface DistrictCaseStat {
  district: DistrictName;
  active: number;
  resolved: number;
  escalated: number;
  total: number;
}

export interface VaccinationProgressData {
  district: DistrictName;
  target: number;
  achieved: number;
  coveragePercent: number;
}

export interface MonthlyReportData {
  month: string;
  fieldSurveillance: number;
  labConfirmations: number;
  quarantineActions: number;
}

export interface DiseaseCategoryDistribution {
  category: string;
  cases: number;
  fill: string;
}

export interface DistrictRiskZone {
  id: string;
  district: DistrictName;
  riskLevel: RiskLevel;
  riskScore: number; // 0 - 100
  activeCasesCount: number;
  dominantDisease: string;
  hotspotVillages: string[];
  quarantineStatus: 'Active' | 'Under Watch' | 'Normal';
  lastUpdated: string;
  ringVaccinationStatus: string;
  latitude?: number;
  longitude?: number;
  containmentRadiusKm?: number;
}

export interface VetStaffWorkload {
  id: string;
  name: string;
  designation: string;
  assignedDistrict: DistrictName;
  assignedTaluka: string;
  assignedCases: number;
  resolvedCases: number;
  pendingCases: number;
  activeTreatments: number;
  capacityUtilization: number; // e.g. 85%
  status: 'Normal' | 'High Load' | 'Overloaded';
  mobile: string;
}

export interface OutbreakCluster {
  id: string;
  clusterName: string;
  district: DistrictName;
  taluka: string;
  disease: string;
  riskLevel: 'high' | 'critical';
  affectedLivestock: number;
  transmissionRate: string; // e.g. "+18% in 48h"
  detectedDate: string;
  containmentRadiusKm: number;
  containmentStatus: 'Ring Vaccination Active' | 'Quarantine Enforced' | 'Field Investigation';
  leadOfficer: string;
}

export interface DistrictResourceAllocation {
  id: string;
  district: DistrictName;
  assignedVets: number;
  requiredVets: number;
  vaccineStockVials: number;
  rapidTestKits: number;
  mobileDispensaries: number;
  quarantineUnits: number;
  status: 'Adequate' | 'Deficit' | 'Surplus';
}

export interface OneHealthMetric {
  id: string;
  pillar: 'animal_health' | 'public_health' | 'environmental_monitoring';
  title: string;
  metric: string;
  status: 'optimal' | 'warning' | 'critical';
  details: string;
  sourceAgency: string;
  lastSyncTime: string;
}

export interface AuditLogEntry {
  id: string;
  user: string;
  role: 'Officer' | 'System' | 'Veterinarian' | 'Lab Admin';
  action: string;
  module: 'Dashboard' | 'Cases' | 'Risk Map' | 'Advisories' | 'Resources' | 'Vaccination' | 'Auth';
  timestamp: string;
  ipAddress: string;
  status: 'Success' | 'Warning' | 'Alert';
}

