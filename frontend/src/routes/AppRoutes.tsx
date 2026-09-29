import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { PublicLayout } from '../layouts/PublicLayout';
import { Home } from '../pages/Home';
import { HowItWorks } from '../pages/HowItWorks';
import { Features } from '../pages/Features';
import { About } from '../pages/About';
import { IvrSimulatorPage } from '../pages/IvrSimulatorPage';
import { LoginPage } from '../auth/pages/LoginPage';
import { SignupPage } from '../auth/pages/SignupPage';
import { UnauthorizedPage } from '../auth/pages/UnauthorizedPage';
import { RoleGuard } from '../auth/guards/RoleGuard';

// Farmer Module (Phase 3 Complete)
import { FarmerLayout } from '../modules/farmer/layouts/FarmerLayout';
import { FarmerDashboard } from '../modules/farmer/pages/FarmerDashboard';
import { AnimalListPage } from '../modules/farmer/pages/AnimalListPage';
import { AnimalRegisterPage } from '../modules/farmer/pages/AnimalRegisterPage';
import { SymptomReportPage } from '../modules/farmer/pages/SymptomReportPage';
import { CaseListPage } from '../modules/farmer/pages/CaseListPage';
import { AnimalPassportPage } from '../modules/farmer/pages/AnimalPassportPage';
import { VaccinationPage } from '../modules/farmer/pages/VaccinationPage';
import { AdvisoriesPage } from '../modules/farmer/pages/AdvisoriesPage';
import { BiosecurityAssessmentPage } from '../modules/farmer/pages/BiosecurityAssessmentPage';
import { FarmerProfilePage } from '../modules/farmer/pages/FarmerProfilePage';

// Veterinarian / Para-vet Module (Phase 4 Complete)
import { VetLayout } from '../modules/vet/layouts/VetLayout';
import { VetDashboard } from '../modules/vet/pages/VetDashboard';
import { CaseQueuePage } from '../modules/vet/pages/CaseQueuePage';
import { CaseDetailsPage } from '../modules/vet/pages/CaseDetailsPage';
import { ExaminationPage } from '../modules/vet/pages/ExaminationPage';
import { TreatmentPage } from '../modules/vet/pages/TreatmentPage';
import { SampleCollectionPage } from '../modules/vet/pages/SampleCollectionPage';
import { VetVaccinationPage } from '../modules/vet/pages/VetVaccinationPage';
import { AnimalHistoryPage } from '../modules/vet/pages/AnimalHistoryPage';
import { RoutePlanningPage } from '../modules/vet/pages/RoutePlanningPage';
import { EscalationPage } from '../modules/vet/pages/EscalationPage';
import { VetProfilePage } from '../modules/vet/pages/VetProfilePage';

// Government Officer Module (Phase 5 Complete)
import { OfficerLayout } from '../modules/officer/layouts/OfficerLayout';
import { OfficerDashboard } from '../modules/officer/pages/OfficerDashboard';
import { CaseOversightPage } from '../modules/officer/pages/CaseOversightPage';
import { RiskMapPage } from '../modules/officer/pages/RiskMapPage';
import { RiskIntelligencePage } from '../modules/officer/pages/RiskIntelligencePage';
import { VaccinationCoveragePage } from '../modules/officer/pages/VaccinationCoveragePage';
import { LabTrackingPage } from '../modules/officer/pages/LabTrackingPage';
import { VetWorkloadPage } from '../modules/officer/pages/VetWorkloadPage';
import { AdvisoryManagementPage } from '../modules/officer/pages/AdvisoryManagementPage';
import { OutbreakAnalyticsPage } from '../modules/officer/pages/OutbreakAnalyticsPage';
import { EarlyWarningPage } from '../modules/officer/pages/EarlyWarningPage';
import { ZoonoticMonitoringPage } from '../modules/officer/pages/ZoonoticMonitoringPage';
import { ResourceAllocationPage } from '../modules/officer/pages/ResourceAllocationPage';
import { OneHealthPage } from '../modules/officer/pages/OneHealthPage';
import { AuditCompliancePage } from '../modules/officer/pages/AuditCompliancePage';
import { OfficerProfilePage } from '../modules/officer/pages/OfficerProfilePage';

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* 1. Dedicated Farmer Module Routes (Phase 3 Complete) */}
      <Route element={<RoleGuard allowedRoles={['farmer']} />}>
        <Route element={<FarmerLayout />}>
          <Route path="/farmer" element={<FarmerDashboard />} />
          <Route path="/farmer/dashboard" element={<FarmerDashboard />} />
          <Route path="/farmer/animals" element={<AnimalListPage />} />
          <Route path="/farmer/animals/add" element={<AnimalRegisterPage />} />
          <Route path="/farmer/report" element={<SymptomReportPage />} />
          <Route path="/farmer/cases" element={<CaseListPage />} />
          <Route path="/farmer/passport" element={<AnimalPassportPage />} />
          <Route path="/farmer/vaccination" element={<VaccinationPage />} />
          <Route path="/farmer/advisories" element={<AdvisoriesPage />} />
          <Route path="/farmer/biosecurity-assessment" element={<BiosecurityAssessmentPage />} />
          <Route
            path="/farmer/ivr-simulator"
            element={
              <Navigate
                to="/unauthorized"
                state={{ requiredRoles: ['officer'], currentRole: 'farmer' }}
                replace
              />
            }
          />
          <Route path="/farmer/profile" element={<FarmerProfilePage />} />
        </Route>
      </Route>

      {/* 2. Dedicated Veterinarian / Para-vet Module Routes (Phase 4 Complete) */}
      <Route element={<RoleGuard allowedRoles={['vet']} />}>
        <Route element={<VetLayout />}>
          <Route path="/vet" element={<VetDashboard />} />
          <Route path="/vet/dashboard" element={<VetDashboard />} />
          <Route path="/vet/cases" element={<CaseQueuePage />} />
          <Route path="/vet/cases/:id" element={<CaseDetailsPage />} />
          <Route path="/vet/examination" element={<ExaminationPage />} />
          <Route path="/vet/treatment" element={<TreatmentPage />} />
          <Route path="/vet/samples" element={<SampleCollectionPage />} />
          <Route path="/vet/vaccination" element={<VetVaccinationPage />} />
          <Route path="/vet/history" element={<AnimalHistoryPage />} />
          <Route path="/vet/route-planning" element={<RoutePlanningPage />} />
          <Route path="/vet/escalation" element={<EscalationPage />} />
          <Route path="/vet/profile" element={<VetProfilePage />} />
        </Route>
      </Route>

      {/* 3. Dedicated Government Officer Module Routes (Phase 5 Complete) */}
      <Route element={<RoleGuard allowedRoles={['officer']} />}>
        <Route element={<OfficerLayout />}>
          <Route path="/officer" element={<OfficerDashboard />} />
          <Route path="/officer/dashboard" element={<OfficerDashboard />} />
          <Route path="/officer/cases" element={<CaseOversightPage />} />
          <Route path="/officer/risk-map" element={<RiskMapPage />} />
          <Route path="/officer/risk-intelligence" element={<RiskIntelligencePage />} />
          <Route path="/officer/vaccination" element={<VaccinationCoveragePage />} />
          <Route path="/officer/labs" element={<LabTrackingPage />} />
          <Route path="/officer/workload" element={<VetWorkloadPage />} />
          <Route path="/officer/advisories" element={<AdvisoryManagementPage />} />
          <Route path="/officer/outbreaks" element={<OutbreakAnalyticsPage />} />
          <Route path="/officer/early-warning" element={<EarlyWarningPage />} />
          <Route path="/officer/zoonotic-monitoring" element={<ZoonoticMonitoringPage />} />
          <Route path="/officer/resources" element={<ResourceAllocationPage />} />
          <Route path="/officer/one-health" element={<OneHealthPage />} />
          <Route path="/officer/audit" element={<AuditCompliancePage />} />
          <Route path="/officer/ivr-simulator" element={<IvrSimulatorPage />} />
          <Route path="/officer/profile" element={<OfficerProfilePage />} />
        </Route>
      </Route>

      {/* 4. Public Routes (Under PublicLayout) */}
      <Route element={<PublicLayout />}>
        {/* Core Public Pages */}
        <Route path="/" element={<Home />} />
        <Route path="/how-it-works" element={<HowItWorks />} />
        <Route path="/features" element={<Features />} />
        <Route path="/about" element={<About />} />
        <Route
          path="/ivr-simulator"
          element={
            <RoleGuard allowedRoles={['officer']}>
              <Navigate to="/officer/ivr-simulator" replace />
            </RoleGuard>
          }
        />

        {/* Authentication Pages */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />

        {/* Unauthorized Access Page */}
        <Route path="/unauthorized" element={<UnauthorizedPage />} />

        {/* Catch-all fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
};
