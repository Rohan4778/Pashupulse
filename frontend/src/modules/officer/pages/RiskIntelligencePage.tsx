import React, { useState, useMemo, useEffect } from 'react';
import {
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  Search,
  SlidersHorizontal,
  CloudSun,
  Activity,
  BarChart3,
  TrendingUp,
  MapPin,
  Syringe,
  Shield,
  Layers,
  Sparkles,
  BrainCircuit,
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
  PieChart,
  Pie,
  Cell,
  ComposedChart,
  Line,
} from 'recharts';
import { useLanguage } from '../../../i18n/LanguageContext';
import {
  getAllCalculatedDistrictRisks,
  RiskLevel,
} from '../mock/riskData';
import { aiRiskApi, AiRiskPrediction } from '../../../services/api/aiRiskApi';

const RISK_COLORS: Record<RiskLevel, { bg: string; border: string; text: string; badge: string; chartColor: string }> = {
  High: {
    bg: 'bg-red-50/40',
    border: 'border-red-300 hover:border-red-500',
    text: 'text-red-950',
    badge: 'bg-red-100 text-red-800 border-red-300 ring-red-500/20',
    chartColor: '#dc2626',
  },
  Medium: {
    bg: 'bg-amber-50/40',
    border: 'border-amber-300 hover:border-amber-500',
    text: 'text-amber-950',
    badge: 'bg-amber-100 text-amber-800 border-amber-300 ring-amber-500/20',
    chartColor: '#d97706',
  },
  Low: {
    bg: 'bg-emerald-50/40',
    border: 'border-emerald-300 hover:border-emerald-500',
    text: 'text-emerald-950',
    badge: 'bg-emerald-100 text-emerald-800 border-emerald-300 ring-emerald-500/20',
    chartColor: '#059669',
  },
};

export const RiskIntelligencePage: React.FC = () => {
  const { t } = useLanguage();
  const page = t.officerModule.riskIntelligencePage;

  // Load all baseline calculated district data
  const rawDistricts = useMemo(() => getAllCalculatedDistrictRisks(), []);

  // Live AI Risk Predictions from Backend
  const [aiPredictions, setAiPredictions] = useState<Record<string, AiRiskPrediction>>({});

  useEffect(() => {
    aiRiskApi
      .getRiskPredictions()
      .then((res) => {
        if (res.success && res.data && res.data.length > 0) {
          const map: Record<string, AiRiskPrediction> = {};
          res.data.forEach((pred) => {
            map[pred.district.toLowerCase()] = pred;
          });
          setAiPredictions(map);
        }
      })
      .catch((err) => {
        console.error('Failed to load AI risk predictions:', err);
      });
  }, []);

  // Combined Districts merging live AI predictions
  const combinedDistricts = useMemo(() => {
    return rawDistricts.map((d) => {
      const pred = aiPredictions[d.district.toLowerCase()];
      if (!pred) return d;
      return {
        ...d,
        compositeRiskScore: pred.riskScore,
        riskLevel: (pred.riskLevel === 'HIGH' ? 'High' : pred.riskLevel === 'MEDIUM' ? 'Medium' : 'Low') as RiskLevel,
        recommendedAction: pred.recommendedAction || d.recommendedAction,
        aiData: pred,
      };
    });
  }, [rawDistricts, aiPredictions]);

  // UI Filters
  const [selectedRiskFilter, setSelectedRiskFilter] = useState<'all' | RiskLevel>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'risk' | 'reports' | 'biosecurity' | 'density'>('risk');

  // Summary Metrics
  const totalDistricts = combinedDistricts.length;
  const highRiskCount = combinedDistricts.filter((d) => d.riskLevel === 'High').length;
  const mediumRiskCount = combinedDistricts.filter((d) => d.riskLevel === 'Medium').length;
  const lowRiskCount = combinedDistricts.filter((d) => d.riskLevel === 'Low').length;

  const avgBiosecurity = Math.round(
    combinedDistricts.reduce((sum, d) => sum + d.biosecurityScore, 0) / totalDistricts
  );

  const totalReports = combinedDistricts.reduce((sum, d) => sum + d.diseaseReports, 0);

  // Filtered and Sorted Districts
  const filteredDistricts = useMemo(() => {
    return combinedDistricts
      .filter((d) => {
        const matchesRisk = selectedRiskFilter === 'all' || d.riskLevel === selectedRiskFilter;
        const query = searchQuery.toLowerCase().trim();
        const matchesSearch =
          !query ||
          d.district.toLowerCase().includes(query) ||
          d.dominantPathogen.toLowerCase().includes(query) ||
          d.primaryRiskFactor.toLowerCase().includes(query);
        return matchesRisk && matchesSearch;
      })
      .sort((a, b) => {
        if (sortBy === 'risk') return b.compositeRiskScore - a.compositeRiskScore;
        if (sortBy === 'reports') return b.diseaseReports - a.diseaseReports;
        if (sortBy === 'biosecurity') return a.biosecurityScore - b.biosecurityScore; // lowest biosecurity first
        if (sortBy === 'density') return b.livestockDensity - a.livestockDensity;
        return 0;
      });
  }, [combinedDistricts, selectedRiskFilter, searchQuery, sortBy]);

  // Chart Data 1: Risk Score vs Biosecurity Comparison
  const comparisonChartData = useMemo(() => {
    return combinedDistricts.map((d) => ({
      district: d.district,
      'Risk Score': d.compositeRiskScore,
      'Biosecurity Score': d.biosecurityScore,
    }));
  }, [combinedDistricts]);

  // Chart Data 2: Density vs Disease Reports
  const densityReportsData = useMemo(() => {
    return combinedDistricts.map((d) => ({
      district: d.district,
      'Livestock Density (km²)': d.livestockDensity,
      'Active Reports': d.diseaseReports,
    }));
  }, [combinedDistricts]);

  // Chart Data 3: Risk Level Distribution Donut
  const distributionData = [
    { name: 'High Risk', value: highRiskCount, color: '#dc2626' },
    { name: 'Medium Watch', value: mediumRiskCount, color: '#d97706' },
    { name: 'Low Normal', value: lowRiskCount, color: '#059669' },
  ];

  return (
    <div className="space-y-6 sm:space-y-8 pb-12">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-teal-950 to-brand-deep p-6 sm:p-8 text-white shadow-xl border border-slate-800">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-6 opacity-10 pointer-events-none">
          <Layers className="w-80 h-80 text-teal-400" />
        </div>

        <div className="relative z-10 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-teal-300 text-xs font-bold border border-white/15">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{page.badge}</span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight">
            {page.title}
          </h1>

          <p className="text-xs sm:text-sm text-teal-100/85 max-w-3xl leading-relaxed">
            {page.subtitle}
          </p>

          {/* AI Model Transparency Badges */}
          <div className="flex flex-wrap items-center gap-2 pt-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-[11px] font-bold border border-indigo-400/30">
              <BrainCircuit className="w-3.5 h-3.5 text-indigo-400" />
              <span>HYBRID MODEL: pashu-risk-v1.0</span>
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 text-[10px] font-mono font-bold border border-amber-400/30">
              MODE: PROTOTYPE
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 text-[10px] font-mono font-bold border border-cyan-400/30">
              DATA: LIMITED_REAL_DATA (14 Cases)
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 text-[10px] font-mono font-bold border border-emerald-400/30">
              SAFEGUARD: CLINICAL TRIAGE AUTHORITATIVE
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-800 text-amber-200 text-[10px] font-semibold border border-amber-400/40">
              Prototype model — insufficient historical field data for validated epidemiological performance. Decision support only.
            </span>
          </div>
        </div>
      </div>

      {/* 4 Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* KPI 1 */}
        <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-5 border border-gray-200/90 shadow-2xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-gray-400">
              {page.kpis.totalDistricts}
            </span>
            <div className="w-8 h-8 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center border border-teal-200">
              <MapPin className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-gray-900">{totalDistricts}</div>
          <span className="text-[11px] text-gray-500 font-medium">Maharashtra State Telemetry</span>
        </div>

        {/* KPI 2 */}
        <div className="bg-red-50/40 rounded-2xl sm:rounded-3xl p-4 sm:p-5 border border-red-200 shadow-2xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-red-700">
              {page.kpis.highRiskDistricts}
            </span>
            <div className="w-8 h-8 rounded-xl bg-red-100 text-red-700 flex items-center justify-center border border-red-200">
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-red-950">{highRiskCount}</div>
          <span className="text-[11px] text-red-700 font-bold inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-red-600 animate-ping" />
            <span>Active Outbreak Containment</span>
          </span>
        </div>

        {/* KPI 3 */}
        <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-5 border border-gray-200/90 shadow-2xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-gray-400">
              {page.kpis.avgBiosecurity}
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-200">
              <Shield className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-900">{avgBiosecurity} / 100</div>
          <span className="text-[11px] text-emerald-700 font-medium">Statewide Farmer Compliance</span>
        </div>

        {/* KPI 4 */}
        <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-5 border border-gray-200/90 shadow-2xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-gray-400">
              {page.kpis.totalReports}
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center border border-amber-200">
              <Activity className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-amber-950">{totalReports}</div>
          <span className="text-[11px] text-amber-700 font-medium">Grassroots Sickness Reports</span>
        </div>
      </div>

      {/* 3 Telemetry Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart 1: Risk vs Biosecurity (2 columns wide on desktop) */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-5 sm:p-6 border border-gray-200/90 shadow-sm space-y-4">
          <div className="border-b border-gray-100 pb-3">
            <h3 className="font-extrabold text-base sm:text-lg text-gray-900 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-teal-600" />
              <span>{page.charts.riskVsBiosecurityTitle}</span>
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              {page.charts.riskVsBiosecuritySubtitle}
            </p>
          </div>

          <div className="h-72 sm:h-80 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonChartData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="district" tick={{ fontSize: 11 }} angle={-35} textAnchor="end" interval={0} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderRadius: '12px',
                    border: 'none',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Legend verticalAlign="top" align="right" wrapperStyle={{ fontSize: 11, paddingBottom: 10 }} />
                <Bar dataKey="Risk Score" fill="#ef4444" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Biosecurity Score" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Statewide Risk Distribution Donut */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-gray-200/90 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="border-b border-gray-100 pb-3">
            <h3 className="font-extrabold text-base sm:text-lg text-gray-900 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-amber-600" />
              <span>{page.charts.riskDistributionTitle}</span>
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              {page.charts.riskDistributionSubtitle}
            </p>
          </div>

          <div className="h-56 sm:h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={distributionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {distributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderRadius: '12px',
                    border: 'none',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-gray-100 text-center text-xs">
            <div className="p-2 rounded-xl bg-red-50 text-red-900 border border-red-200">
              <span className="block font-black text-lg">{highRiskCount}</span>
              <span className="text-[10px] uppercase font-bold text-red-700">High Risk</span>
            </div>
            <div className="p-2 rounded-xl bg-amber-50 text-amber-900 border border-amber-200">
              <span className="block font-black text-lg">{mediumRiskCount}</span>
              <span className="text-[10px] uppercase font-bold text-amber-700">Medium</span>
            </div>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-900 border border-emerald-200">
              <span className="block font-black text-lg">{lowRiskCount}</span>
              <span className="text-[10px] uppercase font-bold text-emerald-700">Normal</span>
            </div>
          </div>
        </div>

        {/* Chart 2: Density vs Disease Reports (Full 3 columns wide) */}
        <div className="lg:col-span-3 bg-white rounded-3xl p-5 sm:p-6 border border-gray-200/90 shadow-sm space-y-4">
          <div className="border-b border-gray-100 pb-3">
            <h3 className="font-extrabold text-base sm:text-lg text-gray-900 flex items-center gap-2">
              <Activity className="w-5 h-5 text-blue-600" />
              <span>{page.charts.densityVsReportsTitle}</span>
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              {page.charts.densityVsReportsSubtitle}
            </p>
          </div>

          <div className="h-72 sm:h-80 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={densityReportsData} margin={{ top: 10, right: 20, left: -10, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="district" tick={{ fontSize: 11 }} angle={-25} textAnchor="end" interval={0} />
                <YAxis yAxisId="left" tick={{ fontSize: 11 }} label={{ value: 'Density (/km²)', angle: -90, position: 'insideLeft', fontSize: 10 }} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} label={{ value: 'Active Cases', angle: 90, position: 'insideRight', fontSize: 10 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderRadius: '12px',
                    border: 'none',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Legend verticalAlign="top" align="right" wrapperStyle={{ fontSize: 11, paddingBottom: 10 }} />
                <Bar yAxisId="left" dataKey="Livestock Density (km²)" fill="#3b82f6" radius={[6, 6, 0, 0]} barSize={24} />
                <Line yAxisId="right" type="monotone" dataKey="Active Reports" stroke="#dc2626" strokeWidth={3} dot={{ r: 4 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-gray-200/90 shadow-2xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Risk Level Filter Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {(['all', 'High', 'Medium', 'Low'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setSelectedRiskFilter(lvl)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all capitalize flex items-center gap-1.5 whitespace-nowrap ${
                  selectedRiskFilter === lvl
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {lvl === 'High' && <span className="w-2 h-2 rounded-full bg-red-500" />}
                {lvl === 'Medium' && <span className="w-2 h-2 rounded-full bg-amber-500" />}
                {lvl === 'Low' && <span className="w-2 h-2 rounded-full bg-emerald-500" />}
                <span>
                  {lvl === 'all'
                    ? page.filters.all
                    : lvl === 'High'
                    ? page.filters.high
                    : lvl === 'Medium'
                    ? page.filters.medium
                    : page.filters.low}
                </span>
              </button>
            ))}
          </div>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-gray-400 shrink-0" />
            <span className="text-xs font-bold text-gray-600 uppercase tracking-wider hidden sm:inline">
              {page.filters.sortBy}:
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              aria-label="Sort District Matrix"
              className="text-xs font-bold bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 text-gray-800 focus:outline-hidden focus:ring-2 focus:ring-teal-500/30"
            >
              <option value="risk">Highest Risk Index</option>
              <option value="reports">Most Disease Reports</option>
              <option value="biosecurity">Lowest Biosecurity Score</option>
              <option value="density">Highest Livestock Density</option>
            </select>
          </div>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={page.filters.searchPlaceholder}
            className="w-full pl-10 pr-4 py-2.5 bg-gray-50 rounded-2xl border border-gray-200 text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 focus:outline-hidden focus:ring-2 focus:ring-teal-500/30 focus:bg-white transition-all"
          />
        </div>
      </div>

      {/* District Risk Cards Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg sm:text-xl font-black text-gray-900">
            District Epidemiological Matrix ({filteredDistricts.length})
          </h2>
          <span className="text-xs font-bold text-gray-500">
            Telemetry Updated in Real-Time
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredDistricts.map((item) => {
            const style = RISK_COLORS[item.riskLevel];

            return (
              <div
                key={item.id}
                className={`rounded-3xl border-2 p-5 sm:p-6 shadow-xs transition-all flex flex-col justify-between space-y-4 hover:shadow-md ${style.bg} ${style.border}`}
              >
                {/* Card Top: District Name & Risk Level Badge */}
                <div className="flex items-start justify-between gap-2 border-b border-gray-200/80 pb-3.5">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-2xl bg-slate-900 text-white flex items-center justify-center font-bold text-sm shadow-2xs shrink-0">
                      {item.district.substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="font-extrabold text-base sm:text-lg text-gray-900 leading-tight">
                        {item.district}
                      </h3>
                      <span className="text-[11px] text-gray-500 font-medium">
                        {item.state} • {item.lastUpdated}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold border shadow-2xs ring-1 ${style.badge}`}
                  >
                    {item.riskLevel === 'High' ? (
                      <ShieldAlert className="w-3.5 h-3.5" />
                    ) : item.riskLevel === 'Medium' ? (
                      <AlertTriangle className="w-3.5 h-3.5" />
                    ) : (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    )}
                    <span>{item.riskLevel} Risk</span>
                  </span>
                </div>

                {/* Composite Risk Score Meter */}
                <div className="space-y-1.5 p-3 rounded-2xl bg-white border border-gray-200/90 shadow-2xs">
                  <div className="flex items-center justify-between text-xs font-extrabold">
                    <span className="text-gray-500 uppercase tracking-wider text-[10px]">
                      Composite Risk Index
                    </span>
                    <span className={`font-mono text-sm ${style.text}`}>
                      {item.compositeRiskScore} / 100
                    </span>
                  </div>
                  <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${item.compositeRiskScore}%`,
                        backgroundColor: style.chartColor,
                      }}
                    />
                  </div>
                </div>

                {/* AI Tripartite Synthesis Pill (when live prediction is attached) */}
                {(item as any).aiData && (
                  <div className="p-2.5 rounded-2xl bg-indigo-50/70 border border-indigo-200/80 text-[11px] space-y-1.5">
                    <div className="flex items-center justify-between text-indigo-950 font-extrabold">
                      <span className="flex items-center gap-1.5">
                        <BrainCircuit className="w-3.5 h-3.5 text-indigo-600" />
                        <span>AI Tripartite Model (0.40R + 0.40M + 0.20W)</span>
                      </span>
                      <span className="text-[10px] font-mono text-indigo-700 font-bold">
                        {(item as any).aiData.predictionWindow}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-1.5 text-center font-mono text-[10px] font-bold">
                      <span className="bg-white px-2 py-0.5 rounded-md text-red-700 border border-red-100 shadow-2xs">
                        Rule: {(item as any).aiData.ruleScore}
                      </span>
                      <span className="bg-white px-2 py-0.5 rounded-md text-amber-700 border border-amber-100 shadow-2xs">
                        ML: {(item as any).aiData.mlScore}
                      </span>
                      <span className="bg-white px-2 py-0.5 rounded-md text-blue-700 border border-blue-100 shadow-2xs">
                        Weather: {(item as any).aiData.weatherScore}
                      </span>
                    </div>
                  </div>
                )}

                {/* 4 Multi-factor Risk Metrics */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {/* Metric 1: Biosecurity Score */}
                  <div className="p-2.5 bg-white rounded-xl border border-gray-200/80 space-y-0.5">
                    <span className="text-gray-400 text-[10px] font-bold uppercase block">
                      {page.card.biosecurityScore}
                    </span>
                    <span
                      className={`font-black text-sm ${
                        item.biosecurityScore >= 75
                          ? 'text-emerald-700'
                          : item.biosecurityScore >= 50
                          ? 'text-amber-700'
                          : 'text-red-700'
                      }`}
                    >
                      {item.biosecurityScore} / 100
                    </span>
                  </div>

                  {/* Metric 2: Weather Risk */}
                  <div className="p-2.5 bg-white rounded-xl border border-gray-200/80 space-y-0.5">
                    <span className="text-gray-400 text-[10px] font-bold uppercase block">
                      {page.card.weatherRisk}
                    </span>
                    <span className="font-extrabold text-sm text-gray-800 flex items-center gap-1">
                      <CloudSun className="w-3.5 h-3.5 text-amber-500" />
                      <span>{item.weatherRisk}</span>
                    </span>
                  </div>

                  {/* Metric 3: Livestock Density */}
                  <div className="p-2.5 bg-white rounded-xl border border-gray-200/80 space-y-0.5">
                    <span className="text-gray-400 text-[10px] font-bold uppercase block">
                      {page.card.livestockDensity}
                    </span>
                    <span className="font-extrabold text-sm text-gray-900">
                      {item.livestockDensity}{' '}
                      <span className="text-[10px] font-normal text-gray-400">/ km²</span>
                    </span>
                  </div>

                  {/* Metric 4: Active Disease Reports */}
                  <div className="p-2.5 bg-white rounded-xl border border-gray-200/80 space-y-0.5">
                    <span className="text-gray-400 text-[10px] font-bold uppercase block">
                      {page.card.diseaseReports}
                    </span>
                    <span className="font-black text-sm text-red-700">
                      {item.diseaseReports} cases
                    </span>
                  </div>
                </div>

                {/* Dominant Pathogen & Primary Vulnerability */}
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500 font-bold uppercase text-[10px]">
                      Dominant Pathogen:
                    </span>
                    <span className="font-extrabold text-gray-900 bg-white px-2 py-0.5 rounded-md border border-gray-200">
                      {item.dominantPathogen}
                    </span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-white border border-gray-200 space-y-1">
                    <span className="text-gray-400 font-bold uppercase text-[10px] block">
                      {page.card.primaryRisk}:
                    </span>
                    <p className="font-bold text-gray-800 leading-snug">
                      {item.primaryRiskFactor}
                    </p>
                  </div>

                  {/* Recommended Action */}
                  <div className="p-2.5 rounded-xl bg-slate-900 text-white space-y-1">
                    <span className="text-teal-300 font-bold uppercase text-[10px] block">
                      {page.card.recommendedAction}:
                    </span>
                    <p className="text-[11px] text-slate-200 leading-snug font-medium">
                      {item.recommendedAction}
                    </p>
                  </div>
                </div>

                {/* Footer: Vaccine coverage & Quarantines */}
                <div className="pt-2 border-t border-gray-200/60 flex items-center justify-between text-[11px] text-gray-600 font-medium">
                  <span className="flex items-center gap-1 text-teal-800 font-bold">
                    <Syringe className="w-3.5 h-3.5 text-teal-600" />
                    <span>Coverage: {item.vaccinationCoverage}%</span>
                  </span>
                  <span className="font-mono text-gray-500">
                    {item.quarantineZones} Quarantine Zones
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
