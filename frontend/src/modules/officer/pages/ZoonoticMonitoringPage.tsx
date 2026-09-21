import React, { useState, useMemo } from 'react';
import {
  Biohazard,
  ShieldAlert,
  CheckCircle2,
  Search,
  Activity,
  BarChart3,
  TrendingUp,
  MapPin,
  HeartPulse,
  ShieldCheck,
  Stethoscope,
  Users,
  Send,
  Flame,
  Bird,
  Dog,
  Milk,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  AreaChart,
  Area,
  Line,
  ComposedChart,
} from 'recharts';
import { useLanguage } from '../../../i18n/LanguageContext';
import {
  ZOONOTIC_DISEASE_SUMMARIES,
  ZOONOTIC_DISTRICT_DATA,
  ZOONOTIC_DISEASE_TREND_DATA,
  ZOONOTIC_HUMAN_RISK_TREND_DATA,
  ZoonoticDiseaseType,
  ZoonoticRiskLevel,
  ZoonoticDistrictRecord,
} from '../mock/zoonoticData';

const RISK_BADGE_STYLES: Record<ZoonoticRiskLevel, { bg: string; text: string; border: string; ring: string; barBg: string }> = {
  HIGH: {
    bg: 'bg-red-50',
    text: 'text-red-700',
    border: 'border-red-200',
    ring: 'ring-red-500/20',
    barBg: 'bg-red-600',
  },
  MEDIUM: {
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    border: 'border-amber-200',
    ring: 'ring-amber-500/20',
    barBg: 'bg-amber-500',
  },
  LOW: {
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    border: 'border-emerald-200',
    ring: 'ring-emerald-500/20',
    barBg: 'bg-emerald-600',
  },
};

export const ZoonoticMonitoringPage: React.FC = () => {
  const { t } = useLanguage();
  const page = t.officerModule.zoonoticMonitoringPage;

  // Local state for interactive table and filters
  const [districtRecords, setDistrictRecords] = useState<ZoonoticDistrictRecord[]>(ZOONOTIC_DISTRICT_DATA);
  const [selectedDiseaseFilter, setSelectedDiseaseFilter] = useState<'ALL' | ZoonoticDiseaseType>('ALL');
  const [selectedRiskFilter, setSelectedRiskFilter] = useState<'ALL' | ZoonoticRiskLevel>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'overview' | 'districts' | 'protocols'>('overview');
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  // Summary Metrics
  const totalAnimalCases = useMemo(
    () => districtRecords.reduce((sum, d) => sum + d.totalAnimalCases, 0),
    [districtRecords]
  );
  const highRiskCount = useMemo(
    () => districtRecords.filter((d) => d.riskLevel === 'HIGH').length,
    [districtRecords]
  );
  const totalHumanExposures = useMemo(
    () => districtRecords.reduce((sum, d) => sum + d.humanExposuresReported, 0),
    [districtRecords]
  );
  const avgHumanRiskScore = useMemo(
    () => Math.round(districtRecords.reduce((sum, d) => sum + d.humanRiskScore, 0) / districtRecords.length),
    [districtRecords]
  );

  // Filtered district list
  const filteredDistricts = useMemo(() => {
    return districtRecords.filter((record) => {
      const matchesRisk = selectedRiskFilter === 'ALL' || record.riskLevel === selectedRiskFilter;
      const matchesDisease =
        selectedDiseaseFilter === 'ALL' ||
        (selectedDiseaseFilter === 'Rabies' && record.rabiesCases > 0) ||
        (selectedDiseaseFilter === 'Brucellosis' && record.brucellosisCases > 0) ||
        (selectedDiseaseFilter === 'Avian Influenza' && record.avianInfluenzaCases > 0);

      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        record.district.toLowerCase().includes(q) ||
        record.division.toLowerCase().includes(q) ||
        record.affectedAreas.some((area) => area.toLowerCase().includes(q));

      return matchesRisk && matchesDisease && matchesSearch;
    });
  }, [districtRecords, selectedRiskFilter, selectedDiseaseFilter, searchQuery]);

  // Handle Action: Dispatch Joint Rapid Team
  const handleDispatchTeam = (districtId: string, districtName: string) => {
    setDistrictRecords((prev) =>
      prev.map((d) => (d.id === districtId ? { ...d, jointTeamDispatched: true } : d))
    );
    setFeedbackMessage(`Joint Veterinary-PHC Rapid Response Team successfully dispatched to ${districtName}. IDSP interlock active.`);
    setTimeout(() => setFeedbackMessage(null), 4500);
  };

  // Handle Action: Issue IDSP Prophylaxis Advisory
  const handleIssueAdvisory = (districtName: string) => {
    setFeedbackMessage(`Emergency One-Health Advisory & Prophylaxis directive issued to ${districtName} Primary Health Centers & Milk Unions.`);
    setTimeout(() => setFeedbackMessage(null), 4500);
  };

  const getDiseaseIcon = (name: ZoonoticDiseaseType) => {
    switch (name) {
      case 'Rabies':
        return <Dog className="w-5 h-5 text-red-600" />;
      case 'Brucellosis':
        return <Milk className="w-5 h-5 text-amber-600" />;
      case 'Avian Influenza':
        return <Bird className="w-5 h-5 text-orange-600" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Feedback */}
      {feedbackMessage && (
        <div className="fixed top-20 right-6 z-50 max-w-md bg-slate-900 text-white p-4 rounded-2xl shadow-2xl border border-teal-500/50 flex items-start gap-3 animate-in fade-in slide-in-from-top-4 duration-300">
          <ShieldCheck className="w-5 h-5 text-teal-400 shrink-0 mt-0.5" />
          <div className="flex-1 text-xs">
            <div className="font-bold text-teal-300">One-Health Action Executed</div>
            <p className="text-gray-300 mt-0.5">{feedbackMessage}</p>
          </div>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-indigo-900/40 relative overflow-hidden">
        <div className="absolute -right-12 -bottom-12 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/20 text-xs font-extrabold text-red-300 border border-red-500/30">
              <Biohazard className="w-3.5 h-3.5 text-red-400" />
              <span>{page?.badge || 'Cross-Species Spillover Surveillance'}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              {page?.title || 'Zoonotic Disease Surveillance & Human Spillover Monitoring'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {page?.subtitle ||
                'Continuous surveillance of high-consequence pathogens transmissible between livestock, wildlife, and human populations (Rabies, Brucellosis, Avian Influenza).'}
            </p>
          </div>

          {/* Real-time Status Widget */}
          <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/15 text-xs font-mono space-y-2 shrink-0">
            <div className="text-indigo-300 font-bold uppercase text-[10px] tracking-wider flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-indigo-300" />
              <span>IDSP / One-Health Sync</span>
            </div>
            <div className="text-white font-bold text-sm flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>Surveillance Grid Active</span>
            </div>
            <div className="text-slate-300 text-[11px]">
              Last Statewide Sync: <span className="text-teal-300 font-bold">10 mins ago</span>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Ribbons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Animal Cases */}
        <div className="bg-white rounded-2xl p-5 border border-gray-200/90 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="w-12 h-12 rounded-xl bg-red-50 border border-red-200 flex items-center justify-center text-red-600 shrink-0">
            <Biohazard className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs font-bold text-gray-500 uppercase tracking-wider">
              {page?.kpis.totalAnimalCases || 'Total Animal Cases'}
            </div>
            <div className="text-2xl font-black text-gray-900 mt-0.5">{totalAnimalCases}</div>
            <div className="text-[11px] text-red-600 font-semibold flex items-center gap-1 mt-0.5">
              <TrendingUp className="w-3 h-3" />
              <span>Across 3 Monitored Pathogens</span>
            </div>
          </div>
        </div>

        {/* KPI 2: High Risk Districts */}
        <div className="bg-white rounded-2xl p-5 border border-gray-200/90 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="w-12 h-12 rounded-xl bg-orange-50 border border-orange-200 flex items-center justify-center text-orange-600 shrink-0">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs font-bold text-gray-500 uppercase tracking-wider">
              {page?.kpis.highRiskDistricts || 'High Spillover Districts'}
            </div>
            <div className="text-2xl font-black text-gray-900 mt-0.5">{highRiskCount} / 10</div>
            <div className="text-[11px] text-orange-600 font-semibold flex items-center gap-1 mt-0.5">
              <span>Immediate Intervention Zones</span>
            </div>
          </div>
        </div>

        {/* KPI 3: Human Exposures */}
        <div className="bg-white rounded-2xl p-5 border border-gray-200/90 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="w-12 h-12 rounded-xl bg-purple-50 border border-purple-200 flex items-center justify-center text-purple-600 shrink-0">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs font-bold text-gray-500 uppercase tracking-wider">
              {page?.kpis.humanExposures || 'Human Exposures Tracked'}
            </div>
            <div className="text-2xl font-black text-gray-900 mt-0.5">{totalHumanExposures}</div>
            <div className="text-[11px] text-purple-700 font-semibold flex items-center gap-1 mt-0.5">
              <span>93% Prophylaxis Complete</span>
            </div>
          </div>
        </div>

        {/* KPI 4: Avg Human Risk Score */}
        <div className="bg-white rounded-2xl p-5 border border-gray-200/90 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600 shrink-0">
            <HeartPulse className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs font-bold text-gray-500 uppercase tracking-wider">
              {page?.kpis.avgHumanRiskScore || 'Avg Human Risk Score'}
            </div>
            <div className="text-2xl font-black text-gray-900 mt-0.5">{avgHumanRiskScore} / 100</div>
            <div className="text-[11px] text-amber-600 font-semibold flex items-center gap-1 mt-0.5">
              <span>Elevated Risk Baseline</span>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-2 border-b border-gray-200 pb-1">
        <button
          type="button"
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all flex items-center gap-2 ${
            activeTab === 'overview'
              ? 'bg-slate-900 text-white shadow-sm'
              : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
          }`}
        >
          <Biohazard className="w-4 h-4" />
          <span>Core Pathogens & Visual Analytics</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('districts')}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all flex items-center gap-2 ${
            activeTab === 'districts'
              ? 'bg-slate-900 text-white shadow-sm'
              : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
          }`}
        >
          <MapPin className="w-4 h-4" />
          <span>District Surveillance Roster ({districtRecords.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('protocols')}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all flex items-center gap-2 ${
            activeTab === 'protocols'
              ? 'bg-slate-900 text-white shadow-sm'
              : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>One-Health SOPs & Inter-Agency Interlock</span>
        </button>
      </div>

      {/* SECTION 1: CORE TRACKED ZOONOTIC DISEASES CARDS */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-gray-900 tracking-tight flex items-center gap-2">
              <Flame className="w-5 h-5 text-red-600" />
              <span>Tracked Priority Zoonoses</span>
            </h2>
            <p className="text-xs text-gray-500">
              Direct surveillance metrics for high-risk animal-to-human transmission vectors.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {ZOONOTIC_DISEASE_SUMMARIES.map((disease) => {
            const riskBadge = RISK_BADGE_STYLES[disease.riskLevel];
            return (
              <div
                key={disease.id}
                className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition-all hover:border-indigo-300 space-y-5"
              >
                {/* Header & Badges */}
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center">
                        {getDiseaseIcon(disease.name)}
                      </div>
                      <div>
                        <h3 className="text-lg font-black text-gray-900">{disease.name}</h3>
                        <p className="text-[11px] font-mono text-gray-500 italic">{disease.scientificName}</p>
                      </div>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider border ring-1 ${riskBadge.bg} ${riskBadge.text} ${riskBadge.border} ${riskBadge.ring}`}
                    >
                      {disease.riskLevel} RISK
                    </span>
                  </div>

                  <p className="text-xs text-gray-600 leading-relaxed font-medium bg-gray-50 p-2.5 rounded-xl border border-gray-100">
                    <span className="font-bold text-gray-800">Primary Reservoir:</span> {disease.primaryReservoir}
                  </p>
                </div>

                {/* Case & Risk Metrics Grid */}
                <div className="grid grid-cols-2 gap-3 bg-slate-50/70 p-3.5 rounded-2xl border border-slate-100 text-xs">
                  <div>
                    <span className="text-[10px] font-bold uppercase text-gray-500">Animal Cases</span>
                    <div className="text-xl font-black text-gray-900">{disease.animalCases}</div>
                    <span className="text-[10px] text-gray-500">{disease.activeOutbreaks} active clusters</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase text-gray-500">Human Exposures</span>
                    <div className="text-xl font-black text-purple-700">{disease.humanExposures}</div>
                    <span className="text-[10px] text-purple-600 font-medium">Under prophylaxis</span>
                  </div>
                </div>

                {/* Human Risk Meter */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-gray-700 flex items-center gap-1.5">
                      <HeartPulse className="w-4 h-4 text-red-500" />
                      <span>Human Risk Score</span>
                    </span>
                    <span className="text-gray-900 font-black">{disease.humanRiskScore} / 100</span>
                  </div>
                  <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${riskBadge.barBg}`}
                      style={{ width: `${disease.humanRiskScore}%` }}
                    />
                  </div>
                </div>

                {/* Affected Areas */}
                <div className="space-y-1.5 text-xs">
                  <div className="font-bold text-gray-800 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Affected Hotspots:</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {disease.affectedAreas.map((area, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded-lg bg-indigo-50/80 text-indigo-950 font-semibold text-[11px] border border-indigo-100"
                      >
                        {area}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Action Guidelines */}
                <div className="space-y-2 border-t border-gray-100 pt-3 text-xs">
                  <div className="font-bold text-gray-800 flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
                    <span>Strategic Containment:</span>
                  </div>
                  <ul className="space-y-1 text-gray-600 text-[11px]">
                    {disease.recommendedInterventions.slice(0, 2).map((rec, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span className="text-teal-600 font-bold">•</span>
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Quick Advisory Button */}
                <button
                  type="button"
                  onClick={() => handleIssueAdvisory(disease.name)}
                  className="w-full py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors shadow-xs"
                >
                  <Send className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Issue {disease.name} Field Directive</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* SECTION 2: CHARTS & VISUAL ANALYTICS */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Chart 1: Disease Trend */}
            <div className="bg-white rounded-3xl p-6 border border-gray-200/90 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-black text-base sm:text-lg text-gray-900 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-indigo-600" />
                    <span>6-Month Zoonotic Disease Trend</span>
                  </h3>
                  <p className="text-xs text-gray-500">
                    Monthly diagnosed animal cases across Rabies, Brucellosis, and Avian Flu
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-800 text-xs font-bold border border-indigo-200">
                  Statewide
                </span>
              </div>

              <div className="h-72 w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={ZOONOTIC_DISEASE_TREND_DATA}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '16px',
                        border: '1px solid #e2e8f0',
                        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                    <Bar dataKey="rabies" name="Rabies Cases" fill="#dc2626" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="brucellosis" name="Brucellosis Cases" fill="#d97706" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="avianInfluenza" name="Avian Flu Cases" fill="#ea580c" radius={[4, 4, 0, 0]} />
                    <Line
                      type="monotone"
                      dataKey="totalCases"
                      name="Total Zoonotic Cases"
                      stroke="#4338ca"
                      strokeWidth={3}
                      dot={{ r: 4, fill: '#4338ca' }}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 2: Human Risk Trend */}
            <div className="bg-white rounded-3xl p-6 border border-gray-200/90 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-black text-base sm:text-lg text-gray-900 flex items-center gap-2">
                    <HeartPulse className="w-5 h-5 text-red-600" />
                    <span>Human Risk Score & Exposure Trend</span>
                  </h3>
                  <p className="text-xs text-gray-500">
                    Composite spillover risk index (0-100) and reported human exposure incidents
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-red-50 text-red-800 text-xs font-bold border border-red-200">
                  IDSP Bridge
                </span>
              </div>

              <div className="h-72 w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={ZOONOTIC_HUMAN_RISK_TREND_DATA}>
                    <defs>
                      <linearGradient id="riskScoreGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="exposuresGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '16px',
                        border: '1px solid #e2e8f0',
                        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                    <Area
                      type="monotone"
                      dataKey="humanRiskScore"
                      name="Human Risk Score (0-100)"
                      stroke="#dc2626"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#riskScoreGrad)"
                    />
                    <Area
                      type="monotone"
                      dataKey="humanExposures"
                      name="Human Exposures Reported"
                      stroke="#7c3aed"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#exposuresGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Chart 3: District Distribution */}
          <div className="bg-white rounded-3xl p-6 border border-gray-200/90 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="font-black text-base sm:text-lg text-gray-900 flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-teal-600" />
                  <span>District-Wise Zoonotic Distribution</span>
                </h3>
                <p className="text-xs text-gray-500">
                  Comparison of Animal Cases by Disease and Human Risk Score across monitored districts
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs font-bold text-gray-600">
                <span className="flex items-center gap-1">
                  <span className="w-3 h-3 rounded-full bg-red-600 inline-block" /> Rabies
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-3 h-3 rounded-full bg-amber-500 inline-block" /> Brucellosis
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-3 h-3 rounded-full bg-orange-500 inline-block" /> Avian Flu
                </span>
              </div>
            </div>

            <div className="h-80 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ZOONOTIC_DISTRICT_DATA}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis
                    dataKey="district"
                    tick={{ fontSize: 10, fill: '#475569' }}
                    interval={0}
                    angle={-15}
                    textAnchor="end"
                    height={45}
                  />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '16px',
                      border: '1px solid #e2e8f0',
                      boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                  <Bar dataKey="rabiesCases" name="Rabies" stackId="a" fill="#dc2626" />
                  <Bar dataKey="brucellosisCases" name="Brucellosis" stackId="a" fill="#d97706" />
                  <Bar dataKey="avianInfluenzaCases" name="Avian Influenza" stackId="a" fill="#ea580c" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 3: DISTRICT SURVEILLANCE ROSTER TABLE */}
      {(activeTab === 'overview' || activeTab === 'districts') && (
        <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg sm:text-xl font-black text-gray-900 tracking-tight flex items-center gap-2">
                <MapPin className="w-5 h-5 text-indigo-600" />
                <span>District Zoonotic Surveillance Grid</span>
              </h2>
              <p className="text-xs text-gray-500">
                Detailed district breakdown of animal cases, human risk score, and rapid response deployment.
              </p>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap items-center gap-3">
              {/* Disease Filter */}
              <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl text-xs font-bold">
                {(['ALL', 'Rabies', 'Brucellosis', 'Avian Influenza'] as const).map((dis) => (
                  <button
                    key={dis}
                    type="button"
                    onClick={() => setSelectedDiseaseFilter(dis)}
                    className={`px-3 py-1.5 rounded-lg transition-all ${
                      selectedDiseaseFilter === dis
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-gray-500 hover:text-gray-900'
                    }`}
                  >
                    {dis === 'ALL' ? 'All Pathogens' : dis}
                  </button>
                ))}
              </div>

              {/* Risk Level Filter */}
              <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl text-xs font-bold">
                {(['ALL', 'HIGH', 'MEDIUM', 'LOW'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setSelectedRiskFilter(lvl)}
                    className={`px-3 py-1.5 rounded-lg transition-all ${
                      selectedRiskFilter === lvl
                        ? 'bg-slate-900 text-white shadow-xs'
                        : 'text-gray-500 hover:text-gray-900'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Search bar */}
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by district name, division, or affected taluka..."
              className="w-full pl-11 pr-4 py-2.5 bg-gray-50 hover:bg-gray-100/70 focus:bg-white border border-gray-200 rounded-2xl text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
            />
          </div>

          {/* Table */}
          <div className="overflow-x-auto rounded-2xl border border-gray-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-gray-700 font-extrabold uppercase text-[10px] tracking-wider border-b border-gray-200">
                <tr>
                  <th className="py-3.5 px-4">District & Division</th>
                  <th className="py-3.5 px-4 text-center">Rabies Cases</th>
                  <th className="py-3.5 px-4 text-center">Brucellosis Cases</th>
                  <th className="py-3.5 px-4 text-center">Avian Flu Cases</th>
                  <th className="py-3.5 px-4 text-center">Total Animal Cases</th>
                  <th className="py-3.5 px-4">Affected Areas / Hotspots</th>
                  <th className="py-3.5 px-4 text-center">Human Risk Score</th>
                  <th className="py-3.5 px-4 text-center">Risk Level</th>
                  <th className="py-3.5 px-4 text-center">Surveillance Status</th>
                  <th className="py-3.5 px-4 text-right">Joint Response Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredDistricts.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="py-8 text-center text-gray-500">
                      No districts matched the selected filter criteria.
                    </td>
                  </tr>
                ) : (
                  filteredDistricts.map((d) => {
                    const badge = RISK_BADGE_STYLES[d.riskLevel];
                    return (
                      <tr key={d.id} className="hover:bg-slate-50/60 transition-colors">
                        <td className="py-3.5 px-4 font-bold text-gray-900">
                          <div className="text-sm font-black">{d.district}</div>
                          <span className="text-[10px] text-gray-500 font-normal uppercase tracking-wider">
                            {d.division} Division
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-center font-bold text-red-600">{d.rabiesCases}</td>
                        <td className="py-3.5 px-4 text-center font-bold text-amber-600">{d.brucellosisCases}</td>
                        <td className="py-3.5 px-4 text-center font-bold text-orange-600">{d.avianInfluenzaCases}</td>
                        <td className="py-3.5 px-4 text-center">
                          <span className="px-2.5 py-1 rounded-lg bg-slate-100 font-black text-slate-900 text-xs">
                            {d.totalAnimalCases}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex flex-wrap gap-1 max-w-xs">
                            {d.affectedAreas.map((area, i) => (
                              <span
                                key={i}
                                className="px-1.5 py-0.5 rounded bg-gray-100 text-[10px] text-gray-700 font-medium"
                              >
                                {area}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <div className="inline-flex flex-col items-center">
                            <span className="font-black text-sm text-gray-900">{d.humanRiskScore}</span>
                            <div className="w-16 bg-gray-200 h-1.5 rounded-full mt-1 overflow-hidden">
                              <div className={`h-full ${badge.barBg}`} style={{ width: `${d.humanRiskScore}%` }} />
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ring-1 ${badge.bg} ${badge.text} ${badge.border} ${badge.ring}`}
                          >
                            {d.riskLevel}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <span className="text-[11px] font-semibold text-gray-700">{d.surveillanceStatus}</span>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          {d.jointTeamDispatched ? (
                            <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold text-xs">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                              <span>Team Deployed</span>
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleDispatchTeam(d.id, d.district)}
                              className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1.5 ml-auto transition-colors shadow-xs"
                            >
                              <Stethoscope className="w-3.5 h-3.5" />
                              <span>Dispatch Team</span>
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SECTION 4: ONE-HEALTH SOPS & INTER-AGENCY PROTOCOLS */}
      {(activeTab === 'overview' || activeTab === 'protocols') && (
        <div className="bg-gradient-to-br from-white to-slate-50 rounded-3xl border border-gray-200/90 shadow-sm p-6 sm:p-8 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-black text-base sm:text-lg text-gray-900 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-teal-600" />
                <span>Inter-Agency One-Health Spillover Containment Protocols</span>
              </h3>
              <p className="text-xs text-gray-500">
                Coordinated response matrix bridging Veterinary Services, Public Health (IDSP), and Local Panchayats.
              </p>
            </div>
            <div className="px-3 py-1 rounded-full bg-teal-50 text-teal-800 border border-teal-200 text-xs font-bold">
              Standard Operating Protocols (SOP-09)
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Step 1: Rabies SOP */}
            <div className="p-5 rounded-2xl bg-red-50/60 border border-red-200/80 space-y-3">
              <div className="flex items-center gap-2 text-red-950 font-black text-sm">
                <Dog className="w-4 h-4 text-red-600" />
                <span>1. Rabies Vector Containment</span>
              </div>
              <p className="text-xs text-gray-700 leading-relaxed font-medium">
                Immediate ring vaccination of all canine & livestock contacts within 3km. Bite victims redirected to PHCs for RIG + 4-dose cell culture vaccine.
              </p>
              <div className="text-[11px] font-bold text-red-800 bg-red-100/80 px-2.5 py-1 rounded-lg">
                Mandatory 10-day quarantine for biting animals
              </div>
            </div>

            {/* Step 2: Brucellosis SOP */}
            <div className="p-5 rounded-2xl bg-amber-50/60 border border-amber-200/80 space-y-3">
              <div className="flex items-center gap-2 text-amber-950 font-black text-sm">
                <Milk className="w-4 h-4 text-amber-600" />
                <span>2. Brucellosis Dairy Interlock</span>
              </div>
              <p className="text-xs text-gray-700 leading-relaxed font-medium">
                Mandatory bulk milk ring testing at cooperative chilling hubs. Immediate PPE enforcement for veterinary calving assistance & abortion disposal.
              </p>
              <div className="text-[11px] font-bold text-amber-800 bg-amber-100/80 px-2.5 py-1 rounded-lg">
                Calf-hood S19 ring vaccination mandated
              </div>
            </div>

            {/* Step 3: Avian Flu SOP */}
            <div className="p-5 rounded-2xl bg-orange-50/60 border border-orange-200/80 space-y-3">
              <div className="flex items-center gap-2 text-orange-950 font-black text-sm">
                <Bird className="w-4 h-4 text-orange-600" />
                <span>3. Avian Flu Bio-Culling Protocols</span>
              </div>
              <p className="text-xs text-gray-700 leading-relaxed font-medium">
                Enforce 1km infected culling radius with strict PPE (N95 + Hazmat) for personnel. Tracheal swab surveillance across 10km buffer zone.
              </p>
              <div className="text-[11px] font-bold text-orange-800 bg-orange-100/80 px-2.5 py-1 rounded-lg">
                Moratorium on live poultry transport
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
