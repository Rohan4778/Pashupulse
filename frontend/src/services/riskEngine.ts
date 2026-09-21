export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH';

export interface BiosecurityAnswers {
  q1_vaccination: number; // 0, 5, 10
  q2_cleaningFrequency: number; // 2, 6, 10
  q3_isolateSick: number; // 0, 5, 10
  q4_outsideAnimals: number; // 0, 5, 10
  q5_transportFrequency: number; // 0, 5, 10
  q6_quarantineNew: number; // 0, 5, 10
  q7_wasteDisposal: number; // 0, 5, 10
  q8_visitorsVehicles: number; // 0, 5, 10
  q9_sharedFeedWater: number; // 0, 4, 10
  q10_reportVeterinarian: number; // 0, 5, 10
}

export interface Recommendation {
  id: string;
  category: string;
  title: string;
  description: string;
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
}

export interface BiosecurityAssessmentResult {
  score: number; // 0 - 100
  riskLevel: RiskLevel;
  riskSummary: string;
  categoryScores: {
    herdHealth: number; // q1, q10 (max 20)
    hygieneDisposal: number; // q2, q7 (max 20)
    isolationQuarantine: number; // q3, q6 (max 20)
    movementTrade: number; // q4, q5 (max 20)
    exposureVectors: number; // q8, q9 (max 20)
  };
  recommendations: Recommendation[];
}

/**
 * Calculates the Biosecurity Score (0–100), Risk Level (LOW, MEDIUM, HIGH),
 * and actionable recommendations tailored to the farm's responses.
 */
export function calculateBiosecurityScore(answers: BiosecurityAnswers): BiosecurityAssessmentResult {
  const values = Object.values(answers);
  const rawSum = values.reduce((acc, curr) => acc + (typeof curr === 'number' ? curr : 0), 0);
  const score = Math.max(0, Math.min(100, Math.round(rawSum)));

  let riskLevel: RiskLevel = 'LOW';
  let riskSummary = '';

  if (score >= 80) {
    riskLevel = 'LOW';
    riskSummary = 'Your farm has strong biosecurity defenses. Your proactive practices significantly protect your herd from infectious livestock epidemics.';
  } else if (score >= 50) {
    riskLevel = 'MEDIUM';
    riskSummary = 'Your farm has moderate biosecurity safeguards. Several vulnerability gaps exist that could allow pathogen entry during disease outbreaks.';
  } else {
    riskLevel = 'HIGH';
    riskSummary = 'Critical biosecurity risks identified. Immediate corrective action is required to prevent pathogen transmission and herd mortality.';
  }

  const categoryScores = {
    herdHealth: (answers.q1_vaccination || 0) + (answers.q10_reportVeterinarian || 0),
    hygieneDisposal: (answers.q2_cleaningFrequency || 0) + (answers.q7_wasteDisposal || 0),
    isolationQuarantine: (answers.q3_isolateSick || 0) + (answers.q6_quarantineNew || 0),
    movementTrade: (answers.q4_outsideAnimals || 0) + (answers.q5_transportFrequency || 0),
    exposureVectors: (answers.q8_visitorsVehicles || 0) + (answers.q9_sharedFeedWater || 0),
  };

  const recommendations: Recommendation[] = [];

  // 1. Vaccination check
  if (answers.q1_vaccination < 10) {
    recommendations.push({
      id: 'rec_vax',
      category: 'Immunization',
      title: 'Complete Scheduled Booster Vaccinations',
      description: 'Ensure all cattle, buffalo, and small ruminants are immunized against FMD, HS, BQ, and PPR before seasonal disease peaks.',
      priority: answers.q1_vaccination === 0 ? 'CRITICAL' : 'HIGH',
    });
  }

  // 2. Cleaning check
  if (answers.q2_cleaningFrequency < 10) {
    recommendations.push({
      id: 'rec_clean',
      category: 'Hygiene & Sanitation',
      title: 'Implement Daily Shed Disinfection',
      description: 'Clean animal sheds daily with lime or approved veterinary disinfectants to eliminate pathogen reservoirs and vector breeding.',
      priority: answers.q2_cleaningFrequency <= 2 ? 'HIGH' : 'MEDIUM',
    });
  }

  // 3. Sick Isolation check
  if (answers.q3_isolateSick < 10) {
    recommendations.push({
      id: 'rec_isolate',
      category: 'Infection Control',
      title: 'Establish a Dedicated Sick Isolation Stall',
      description: 'Separate animals showing fever, nasal discharge, blisters, or reduced milk yield immediately from healthy stock.',
      priority: 'CRITICAL',
    });
  }

  // 4. Outside animals & Quarantine check
  if (answers.q6_quarantineNew < 10 || answers.q4_outsideAnimals < 10) {
    recommendations.push({
      id: 'rec_quarantine',
      category: 'Biosecurity Protocols',
      title: 'Enforce 14-Day Quarantine for New Livestock',
      description: 'Keep all newly purchased or transported animals isolated for at least 14 days and observe for symptoms before introducing to the herd.',
      priority: 'HIGH',
    });
  }

  // 5. Waste Disposal check
  if (answers.q7_wasteDisposal < 10) {
    recommendations.push({
      id: 'rec_disposal',
      category: 'Waste Management',
      title: 'Safe Carcass & Biological Waste Disposal',
      description: 'Dispose of deceased animal remains by deep burial (minimum 6 feet) covered with quicklime away from water sources.',
      priority: answers.q7_wasteDisposal === 0 ? 'CRITICAL' : 'HIGH',
    });
  }

  // 6. Water & Feed source check
  if (answers.q9_sharedFeedWater < 10) {
    recommendations.push({
      id: 'rec_water',
      category: 'Feed & Water Safety',
      title: 'Protect Clean Water and Feed Storage',
      description: 'Avoid shared communal water troughs during active outbreak seasons to prevent waterborne contagion across neighboring herds.',
      priority: answers.q9_sharedFeedWater === 0 ? 'HIGH' : 'MEDIUM',
    });
  }

  // 7. Vet reporting check
  if (answers.q10_reportVeterinarian < 10) {
    recommendations.push({
      id: 'rec_reporting',
      category: 'Veterinary Coordination',
      title: 'Report First Signs of Sickness to Veterinarian',
      description: 'Use the PashuPulse Report tool to notify your assigned village veterinarian immediately rather than waiting for symptoms to worsen.',
      priority: 'HIGH',
    });
  }

  // Fallback if score is 100%
  if (recommendations.length === 0) {
    recommendations.push({
      id: 'rec_maintain',
      category: 'Excellence',
      title: 'Maintain Current Biosecurity Best Practices',
      description: 'Your biosecurity protocols are exemplary. Continue regular booster schedules, visitor logs, and daily sanitation.',
      priority: 'LOW',
    });
  }

  return {
    score,
    riskLevel,
    riskSummary,
    categoryScores,
    recommendations,
  };
}

