import { DistrictRiskZone, DistrictCaseStat, VaccinationProgressData } from '../types/officer.types';

// Standardized mapping dictionary for district name variants across datasets
export const DISTRICT_NAME_MAP: Record<string, string> = {
  'ahmadnagar': 'Ahmednagar',
  'ahmednagar': 'Ahmednagar',
  'ahilyanagar': 'Ahmednagar',
  'akola': 'Akola',
  'amravati': 'Amravati',
  'aurangabad': 'Chhatrapati Sambhajinagar',
  'chhatrapati sambhajinagar': 'Chhatrapati Sambhajinagar',
  'sambhajinagar': 'Chhatrapati Sambhajinagar',
  'bhandara': 'Bhandara',
  'bid': 'Beed',
  'beed': 'Beed',
  'buldana': 'Buldhana',
  'buldhana': 'Buldhana',
  'chandrapur': 'Chandrapur',
  'dhule': 'Dhule',
  'gadchiroli': 'Gadchiroli',
  'gondia': 'Gondia',
  'gondiya': 'Gondia',
  'hingoli': 'Hingoli',
  'jalgaon': 'Jalgaon',
  'jalna': 'Jalna',
  'kolhapur': 'Kolhapur',
  'latur': 'Latur',
  'mumbai': 'Mumbai City',
  'mumbai city': 'Mumbai City',
  'mumbai suburban': 'Mumbai Suburban',
  'nagpur': 'Nagpur',
  'nanded': 'Nanded',
  'nandurbar': 'Nandurbar',
  'nashik': 'Nashik',
  'osmanabad': 'Dharashiv',
  'dharashiv': 'Dharashiv',
  'osmanabad (dharashiv)': 'Dharashiv',
  'dharashiv (osmanabad)': 'Dharashiv',
  'palghar': 'Palghar',
  'parbhani': 'Parbhani',
  'pune': 'Pune',
  'raigad': 'Raigad',
  'raigarh': 'Raigad',
  'ratnagiri': 'Ratnagiri',
  'sangli': 'Sangli',
  'satara': 'Satara',
  'sindhudurg': 'Sindhudurg',
  'solapur': 'Solapur',
  'thane': 'Thane',
  'wardha': 'Wardha',
  'washim': 'Washim',
  'yavatmal': 'Yavatmal'
};

/**
 * Normalizes any variation of a Maharashtra district name into its canonical name.
 */
export function normalizeDistrictName(rawName: string | undefined | null): string {
  if (!rawName) return '';
  const cleaned = rawName.trim().toLowerCase().replace(/\s+/g, ' ');
  return DISTRICT_NAME_MAP[cleaned] || rawName.trim();
}

export interface DistrictGeoData {
  districtName: string;
  centroid: { lat: number; lng: number };
  zone?: DistrictRiskZone;
  stats?: DistrictCaseStat;
  vaccine?: VaccinationProgressData;
  riskLevel: 'critical' | 'high' | 'medium' | 'low' | 'neutral';
  riskScore: number;
  activeCases: number;
  dominantDisease: string;
  vaccinationCoverage: number;
  quarantineStatus: string;
  ringVaccinationStatus: string;
}

/**
 * Calculates district style for Leaflet polygon rendering
 */
export function getDistrictPolygonStyle(
  _districtName: string,
  layerMode: 'epidemic' | 'vaccine' | 'vector',
  data: DistrictGeoData | undefined,
  isHovered: boolean,
  isSelected: boolean,
  filterLevel: 'all' | 'high' | 'medium' | 'low'
) {
  let fillColor = '#64748b'; // Neutral fallback
  let fillOpacity = 0.35;
  let strokeColor = '#334155';
  let weight = 1.2;

  // Filter check
  const isMuted = filterLevel !== 'all' && data?.riskLevel !== filterLevel;

  if (layerMode === 'epidemic') {
    const level = data?.riskLevel || 'neutral';
    switch (level) {
      case 'critical':
        fillColor = '#9333ea';
        fillOpacity = 0.75;
        strokeColor = '#a855f7';
        break;
      case 'high':
        fillColor = '#ef4444';
        fillOpacity = 0.70;
        strokeColor = '#f87171';
        break;
      case 'medium':
        fillColor = '#f59e0b';
        fillOpacity = 0.60;
        strokeColor = '#fbbf24';
        break;
      case 'low':
        fillColor = '#10b981';
        fillOpacity = 0.45;
        strokeColor = '#34d399';
        break;
      default:
        fillColor = '#64748b';
        fillOpacity = 0.25;
        strokeColor = '#94a3b8';
    }
  } else if (layerMode === 'vaccine') {
    const cov = data?.vaccinationCoverage ?? 0;
    if (cov >= 90) {
      fillColor = '#059669';
      fillOpacity = 0.70;
      strokeColor = '#10b981';
    } else if (cov >= 80) {
      fillColor = '#0d9488';
      fillOpacity = 0.60;
      strokeColor = '#14b8a6';
    } else if (cov >= 70) {
      fillColor = '#d97706';
      fillOpacity = 0.55;
      strokeColor = '#f59e0b';
    } else if (cov > 0) {
      fillColor = '#dc2626';
      fillOpacity = 0.65;
      strokeColor = '#ef4444';
    } else {
      fillColor = '#64748b';
      fillOpacity = 0.25;
      strokeColor = '#94a3b8';
    }
  } else if (layerMode === 'vector') {
    const score = data?.riskScore ?? 0;
    if (score >= 80) {
      fillColor = '#c2410c';
      fillOpacity = 0.70;
      strokeColor = '#ea580c';
    } else if (score >= 50) {
      fillColor = '#d97706';
      fillOpacity = 0.55;
      strokeColor = '#f59e0b';
    } else {
      fillColor = '#0284c7';
      fillOpacity = 0.45;
      strokeColor = '#38bdf8';
    }
  }

  if (isMuted) {
    fillOpacity = 0.15;
    strokeColor = '#475569';
  }

  if (isHovered) {
    strokeColor = '#ffffff';
    weight = 2.5;
    fillOpacity = Math.min(fillOpacity + 0.25, 0.95);
  }

  if (isSelected) {
    strokeColor = '#38bdf8';
    weight = 3.5;
    fillOpacity = Math.min(fillOpacity + 0.2, 0.95);
  }

  return {
    fillColor,
    fillOpacity,
    color: strokeColor,
    weight,
    dashArray: isSelected ? '4, 4' : undefined,
  };
}
