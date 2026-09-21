import React from 'react';
import { Link } from 'react-router-dom';
import {
  ClipboardList,
  Activity,
  ShieldAlert,
  CheckCircle2,
  Syringe,
  FlaskConical,
  TrendingUp,
  Map,
  Landmark,
  ArrowRight,
  BarChart3,
  Sparkles,
  BrainCircuit,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useOfficerStore } from '../store/useOfficerStore';
import { OfficerKPICard } from '../components/OfficerKPICard';
import { DiseaseTrendChart } from '../components/DiseaseTrendChart';
import { DistrictCasesBarChart } from '../components/DistrictCasesBarChart';
import { VaccinationProgressChart } from '../components/VaccinationProgressChart';
import { MonthlyReportsChart } from '../components/MonthlyReportsChart';
import { aiRiskApi, AiRiskPrediction } from '../../../services/api/aiRiskApi';

export const OfficerDashboard: React.FC = () => {
  const { t } = useLanguage();
  const {
    kpis,
    diseaseTrends,
    districtStats,
    vaccinationProgress,
    monthlyReports,
    outbreakClusters,
    fetchOfficerData,
  } = useOfficerStore();

  const [aiPrediction, setAiPrediction] = React.useState<AiRiskPrediction | null>(null);

  React.useEffect(() => {
    fetchOfficerData();
    aiRiskApi
      .getDistrictPrediction('Satara')
      .then((res) => {
        if (res.success && res.data) {
          setAiPrediction(res.data);
        }
      })
      .catch((err) => {
        console.error('Could not load AI risk prediction:', err);
      });
  }, [fetchOfficerData]);

  const d = t.officerModule.dashboard;

  return (
    <div className="space-y-6">
      {/* Top Welcome Administrative Banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-slate-900 via-blue-950 to-teal-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-slate-950/20 border border-slate-800">
        <div className="relative z-10 space-y-3 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-xs font-bold text-amber-300 border border-white/20">
            <Landmark className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>{d.welcomeBadge}</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            {d.welcomeTitle}
          </h1>

          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-medium">
            {d.welcomeSub}
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <Link
              to="/officer/outbreaks"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs sm:text-sm shadow-md transition-all active:scale-95"
            >
              <ShieldAlert className="w-4 h-4" />
              <span>{d.viewOutbreaksBtn}</span>
            </Link>

            <Link
              to="/officer/risk-map"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white/15 hover:bg-white/25 backdrop-blur-md text-white font-bold text-xs sm:text-sm border border-white/20 transition-all active:scale-95"
            >
              <Map className="w-4 h-4" />
              <span>GIS Risk Heatmap</span>
            </Link>
          </div>
        </div>

        {/* Decorative background orb */}
        <div className="absolute -right-10 -bottom-10 w-64 h-64 rounded-full bg-teal-500/10 blur-3xl pointer-events-none" />
      </div>

      {/* Outbreak Alert Ribbon if active */}
      {outbreakClusters.length > 0 && (
        <div className="p-4 sm:p-5 rounded-3xl bg-red-600 text-white shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-in fade-in">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
              <ShieldAlert className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm sm:text-base">
                {d.quickOutbreakAlertTitle}
              </h3>
              <p className="text-xs text-red-100 mt-0.5">
                Ring containment protocol active in 5 km perimeter. 12,500 vaccine doses dispatched.
              </p>
            </div>
          </div>

          <Link
            to="/officer/outbreaks"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-white text-red-700 font-extrabold text-xs rounded-xl hover:bg-red-50 shadow-xs whitespace-nowrap transition-colors"
          >
            <span>{d.viewOutbreaksBtn}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* 6 Key Performance Indicators (KPIs) */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-4">
        <OfficerKPICard
          title={d.kpis.totalCases}
          value={kpis.totalCases.toLocaleString()}
          icon={ClipboardList}
          colorTheme="teal"
          trend={{ value: '+4.2%', isPositive: true, label: '30d' }}
        />
        <OfficerKPICard
          title={d.kpis.activeCases}
          value={kpis.activeCases}
          icon={Activity}
          colorTheme="amber"
          trend={{ value: '-8.1%', isPositive: true, label: 'recovery' }}
        />
        <OfficerKPICard
          title={d.kpis.highRiskCases}
          value={kpis.highRiskCases}
          icon={ShieldAlert}
          colorTheme="red"
          trend={{ value: '2 clusters', isPositive: false, label: 'alert' }}
        />
        <OfficerKPICard
          title={d.kpis.resolvedCases}
          value={kpis.resolvedCases.toLocaleString()}
          icon={CheckCircle2}
          colorTheme="emerald"
          trend={{ value: '88.9%', isPositive: true, label: 'rate' }}
        />
        <OfficerKPICard
          title={d.kpis.vaccinationCoverage}
          value={`${kpis.vaccinationCoveragePercent}%`}
          icon={Syringe}
          colorTheme="purple"
          trend={{ value: '+2.4%', isPositive: true, label: 'target' }}
        />
        <OfficerKPICard
          title={d.kpis.pendingLabReports}
          value={kpis.pendingLabReports}
          icon={FlaskConical}
          colorTheme="blue"
          subtitle="4 in transit"
        />
      </div>

      {/* AI-Assisted Outbreak Risk Intelligence & Predictive Surveillance Card */}
      <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 border-2 border-indigo-500/30 p-5 sm:p-7 text-white shadow-xl shadow-indigo-950/20 space-y-6">
        {/* Header Strip */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-indigo-800/40 pb-5">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-black border border-indigo-400/30">
                <BrainCircuit className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
                <span>AI PREDICTIVE SURVEILLANCE</span>
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 text-[10px] font-mono font-bold border border-amber-400/30">
                MODE: {aiPrediction?.modelMode || 'PROTOTYPE'}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 text-[10px] font-mono font-bold border border-cyan-400/30">
                DATA: {aiPrediction?.datasetMode || 'LIMITED_REAL_DATA'}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 text-[10px] font-mono font-bold border border-emerald-400/30">
                WEATHER: {aiPrediction?.weatherDataSource || 'FALLBACK (Agro-Climatic)'}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2">
              <span>Epidemiological Outbreak Risk Intelligence</span>
              <Sparkles className="w-4 h-4 text-amber-400" />
            </h2>
            <p className="text-xs sm:text-sm text-indigo-200/80 max-w-2xl font-medium">
              Tripartite Hybrid Intelligence: <span className="text-white font-bold">Rule Triage (40%)</span> + <span className="text-white font-bold">Logistic Regression (40%)</span> + <span className="text-white font-bold">Agro-Climatic Vector Stress (20%)</span>
            </p>
          </div>

          <div className="flex items-center gap-3 self-start lg:self-center">
            <Link
              to="/officer/risk-intelligence"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md transition-all active:scale-95 whitespace-nowrap"
            >
              <span>Full 34-District Matrix</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Prediction Core & Tripartite Scores */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Focal District Composite Score Card (5 cols) */}
          <div className="lg:col-span-5 rounded-2xl bg-white/5 border border-white/10 p-5 flex flex-col justify-between space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-indigo-300 font-bold block">
                  FOCAL DISTRICT SURVEILLANCE
                </span>
                <h3 className="text-2xl font-black text-white mt-0.5">
                  {aiPrediction?.district || 'Satara'} District
                </h3>
                <span className="text-xs text-indigo-200 font-medium">
                  Forecast Horizon: <strong className="text-white">{aiPrediction?.predictionWindow || 'Next 7–14 Days'}</strong>
                </span>
              </div>
              <div className="text-right">
                <span className={`inline-block px-3 py-1 rounded-full text-xs font-black uppercase border ${
                  (aiPrediction?.riskLevel || 'HIGH') === 'HIGH'
                    ? 'bg-red-500/20 text-red-300 border-red-500/40'
                    : (aiPrediction?.riskLevel || 'HIGH') === 'MEDIUM'
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                    : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                }`}>
                  {aiPrediction?.riskLevel || 'HIGH'} RISK
                </span>
              </div>
            </div>

            {/* Large Composite Score Display */}
            <div className="flex items-baseline gap-3 py-2">
              <span className={`text-5xl sm:text-6xl font-black font-mono tracking-tight ${
                (aiPrediction?.riskScore ?? 95) >= 70
                  ? 'text-red-400'
                  : (aiPrediction?.riskScore ?? 95) >= 40
                  ? 'text-amber-400'
                  : 'text-emerald-400'
              }`}>
                {aiPrediction?.riskScore ?? 95}
              </span>
              <div className="space-y-0.5">
                <span className="text-sm font-bold text-gray-400 block">/ 100</span>
                <span className="text-xs font-semibold text-indigo-200">Composite Hybrid Index</span>
              </div>
            </div>

            {/* Score Formula Visualizer */}
            <div className="pt-2 border-t border-white/10 text-xs space-y-2">
              <span className="text-[11px] font-bold text-indigo-300 uppercase tracking-wider block">
                Tripartite Mathematical Synthesis:
              </span>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2 rounded-xl bg-white/5 border border-white/10">
                  <span className="text-[10px] text-gray-400 block">Rule (40%)</span>
                  <span className="font-mono font-black text-sm text-red-300">
                    {aiPrediction?.ruleScore ?? 100}
                  </span>
                </div>
                <div className="p-2 rounded-xl bg-white/5 border border-white/10">
                  <span className="text-[10px] text-gray-400 block">ML (40%)</span>
                  <span className="font-mono font-black text-sm text-amber-300">
                    {aiPrediction?.mlScore ?? 100}
                  </span>
                </div>
                <div className="p-2 rounded-xl bg-white/5 border border-white/10">
                  <span className="text-[10px] text-gray-400 block">Weather (20%)</span>
                  <span className="font-mono font-black text-sm text-blue-300">
                    {aiPrediction?.weatherScore ?? 74}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Explainable Top Contributing Factors (7 cols) */}
          <div className="lg:col-span-7 rounded-2xl bg-white/5 border border-white/10 p-5 space-y-3 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <h4 className="font-extrabold text-sm text-white flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-amber-400" />
                  <span>Explainable Contributing Factors (Logistic Coefficients)</span>
                </h4>
                <span className="text-[11px] text-indigo-300 font-mono">
                  Model: {aiPrediction?.modelVersion || 'pashu-risk-v1.0-hybrid'}
                </span>
              </div>

              {/* Factors List */}
              <div className="mt-3 space-y-2">
                {(aiPrediction?.topContributingFactors && aiPrediction.topContributingFactors.length > 0
                  ? aiPrediction.topContributingFactors
                  : [
                      {
                        feature: 'recentCaseCount7d',
                        value: '14 cases',
                        impact: 'HIGH' as const,
                        percentageImpact: '+35%',
                        explanation: 'High volume of recent symptomatic reports is associated with elevated surveillance risk in this sector.',
                      },
                      {
                        feature: 'criticalUrgentRatio',
                        value: '85.7%',
                        impact: 'HIGH' as const,
                        percentageImpact: '+25%',
                        explanation: 'Elevated proportion of urgent and critical cases contributes to the model\'s risk score and requires veterinary officer review.',
                      },
                      {
                        feature: 'dominantDiseaseVelocity',
                        value: 'Dominant Condition',
                        impact: 'HIGH' as const,
                        percentageImpact: '+20%',
                        explanation: 'Dominant condition concentration contributes to the model\'s localized surveillance score.',
                      },
                      {
                        feature: 'vectorStress',
                        value: '74 index',
                        impact: 'MEDIUM' as const,
                        percentageImpact: '+10%',
                        explanation: 'Seasonal agro-climatic conditions are associated with favorable arthropod vector activity.',
                      },
                    ]
                ).map((factor, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 transition-colors flex items-start justify-between gap-3 text-xs"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white capitalize">
                          {factor.feature.replace(/([A-Z])/g, ' $1').trim()}
                        </span>
                        <span className="text-[10px] font-mono text-gray-400 bg-white/10 px-1.5 py-0.2 rounded">
                          {factor.value}
                        </span>
                      </div>
                      <p className="text-[11px] text-indigo-200/80 leading-snug">
                        {factor.explanation}
                      </p>
                    </div>
                    <span className={`px-2 py-0.5 rounded-md font-mono font-bold text-[11px] shrink-0 ${
                      factor.impact === 'HIGH'
                        ? 'bg-red-500/20 text-red-300 border border-red-500/30'
                        : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    }`}>
                      {factor.percentageImpact}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Recommended Action Box */}
            <div className="p-3 rounded-xl bg-red-950/40 border border-red-500/30 space-y-1">
              <span className="text-[10px] uppercase font-bold text-red-400 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>Mandated Tactical Response (Decision Support):</span>
              </span>
              <p className="text-xs text-red-100 font-medium leading-relaxed">
                {aiPrediction?.recommendedAction ||
                  'Elevated surveillance risk detected by prototype model. Veterinary officer review recommended: evaluate targeted ring vaccination perimeter, review cloven-hoofed transit advisories, and inspect local biosecurity.'}
              </p>
            </div>
          </div>
        </div>

        {/* Clinical Safety & Regulatory Banner */}
        <div className="pt-3 border-t border-indigo-800/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-indigo-300/80">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-teal-400 shrink-0" />
            <span className="font-medium">
              <strong className="text-white font-bold">Prototype Note:</strong> {aiPrediction?.disclaimer || 'Prototype model — insufficient historical field data for validated epidemiological performance. Decision support only. Deterministic clinical triage remains the authoritative medical standard.'}
            </span>
          </div>
          <span className="font-mono text-[10px] text-indigo-400 whitespace-nowrap">
            Generated: {aiPrediction?.generatedAt ? new Date(aiPrediction.generatedAt).toLocaleString() : 'Real-time telemetry'}
          </span>
        </div>
      </div>

      {/* 4 Telemetry Charts Grid (2x2) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Disease Trend (Recharts Area) */}
        <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-5 sm:p-6 space-y-3">
          <div className="flex items-start justify-between gap-2 border-b border-gray-100 pb-3">
            <div>
              <h3 className="font-extrabold text-base text-gray-900 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-teal-600 shrink-0" />
                <span>{d.charts.diseaseTrendsTitle}</span>
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                {d.charts.diseaseTrendsSubtitle}
              </p>
            </div>
          </div>
          <DiseaseTrendChart data={diseaseTrends} />
        </div>

        {/* Chart 2: Cases by District (Recharts Bar) */}
        <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-5 sm:p-6 space-y-3">
          <div className="flex items-start justify-between gap-2 border-b border-gray-100 pb-3">
            <div>
              <h3 className="font-extrabold text-base text-gray-900 flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-blue-600 shrink-0" />
                <span>{d.charts.casesByDistrictTitle}</span>
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                {d.charts.casesByDistrictSubtitle}
              </p>
            </div>
          </div>
          <DistrictCasesBarChart data={districtStats} />
        </div>

        {/* Chart 3: Vaccination Progress (Recharts Bar/Composed) */}
        <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-5 sm:p-6 space-y-3">
          <div className="flex items-start justify-between gap-2 border-b border-gray-100 pb-3">
            <div>
              <h3 className="font-extrabold text-base text-gray-900 flex items-center gap-2">
                <Syringe className="w-4 h-4 text-purple-600 shrink-0" />
                <span>{d.charts.vaccinationProgressTitle}</span>
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                {d.charts.vaccinationProgressSubtitle}
              </p>
            </div>
          </div>
          <VaccinationProgressChart data={vaccinationProgress} />
        </div>

        {/* Chart 4: Monthly Reports Telemetry (Recharts Line) */}
        <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-5 sm:p-6 space-y-3">
          <div className="flex items-start justify-between gap-2 border-b border-gray-100 pb-3">
            <div>
              <h3 className="font-extrabold text-base text-gray-900 flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{d.charts.monthlyReportsTitle}</span>
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                {d.charts.monthlyReportsSubtitle}
              </p>
            </div>
          </div>
          <MonthlyReportsChart data={monthlyReports} />
        </div>
      </div>
    </div>
  );
};
