import React, { useState, useMemo, useEffect } from 'react';
import {
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  Search,
  SlidersHorizontal,
  BellRing,
  Syringe,
  Activity,
  MapPin,
  Calendar,
  Send,
  Check,
  Megaphone,
  Radio,
  Sparkles,
  BrainCircuit,
} from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { officerApi } from '../../../services/api/officerApi';
import {
  EARLY_WARNING_ALERTS,
  EarlyWarningAlert,
  AlertSeverity,
  AlertType,
} from '../mock/earlyWarningData';

const SEVERITY_STYLES: Record<
  AlertSeverity,
  {
    bg: string;
    border: string;
    text: string;
    badgeBg: string;
    iconColor: string;
    icon: React.ElementType;
    pulseColor: string;
  }
> = {
  RED: {
    bg: 'bg-red-50/40',
    border: 'border-red-300 hover:border-red-500',
    text: 'text-red-950',
    badgeBg: 'bg-red-100 text-red-800 border-red-300 ring-red-500/20',
    iconColor: 'text-red-600',
    icon: ShieldAlert,
    pulseColor: 'bg-red-500',
  },
  YELLOW: {
    bg: 'bg-amber-50/40',
    border: 'border-amber-300 hover:border-amber-500',
    text: 'text-amber-950',
    badgeBg: 'bg-amber-100 text-amber-800 border-amber-300 ring-amber-500/20',
    iconColor: 'text-amber-600',
    icon: AlertTriangle,
    pulseColor: 'bg-amber-500',
  },
  GREEN: {
    bg: 'bg-emerald-50/40',
    border: 'border-emerald-300 hover:border-emerald-500',
    text: 'text-emerald-950',
    badgeBg: 'bg-emerald-100 text-emerald-800 border-emerald-300 ring-emerald-500/20',
    iconColor: 'text-emerald-600',
    icon: CheckCircle2,
    pulseColor: 'bg-emerald-500',
  },
};

const ALERT_TYPE_CONFIG: Record<
  AlertType,
  { label: string; icon: React.ElementType; badgeClass: string }
> = {
  'High Disease Risk': {
    label: 'High Disease Risk',
    icon: ShieldAlert,
    badgeClass: 'bg-rose-100 text-rose-800 border-rose-200',
  },
  'Low Vaccination Coverage': {
    label: 'Low Vaccination Coverage',
    icon: Syringe,
    badgeClass: 'bg-purple-100 text-purple-800 border-purple-200',
  },
  'Increase In Disease Reports': {
    label: 'Increase In Disease Reports',
    icon: Activity,
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-200',
  },
};

export const EarlyWarningPage: React.FC = () => {
  const { t } = useLanguage();
  const page = t.officerModule.earlyWarningPage;

  // Local Alerts State
  const [alerts, setAlerts] = useState<EarlyWarningAlert[]>(EARLY_WARNING_ALERTS);

  useEffect(() => {
    officerApi.getEarlyWarnings().then((res) => {
      if (res.success && res.data && res.data.length > 0) {
        setAlerts(res.data as EarlyWarningAlert[]);
      }
    }).catch((err) => {
      console.error('Could not fetch early warnings from API:', err);
    });
  }, []);

  // Filters State
  const [selectedSeverity, setSelectedSeverity] = useState<'ALL' | AlertSeverity>('ALL');
  const [selectedType, setSelectedType] = useState<'ALL' | AlertType>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // KPIs
  const redCount = useMemo(() => alerts.filter((a) => a.severity === 'RED').length, [alerts]);
  const yellowCount = useMemo(() => alerts.filter((a) => a.severity === 'YELLOW').length, [alerts]);
  const greenCount = useMemo(() => alerts.filter((a) => a.severity === 'GREEN').length, [alerts]);
  const totalCount = alerts.length;

  // Filtered Alerts
  const filteredAlerts = useMemo(() => {
    return alerts.filter((alert) => {
      const matchesSeverity = selectedSeverity === 'ALL' || alert.severity === selectedSeverity;
      const matchesType = selectedType === 'ALL' || alert.alertType === selectedType;
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !query ||
        alert.title.toLowerCase().includes(query) ||
        alert.district.toLowerCase().includes(query) ||
        alert.pathogen.toLowerCase().includes(query) ||
        alert.affectedSpecies.toLowerCase().includes(query);

      return matchesSeverity && matchesType && matchesSearch;
    });
  }, [alerts, selectedSeverity, selectedType, searchQuery]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const handleAcknowledge = (id: string, district: string) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, actionStatus: 'Under Action' } : a))
    );
    showToast(`Emergency Rapid Response Protocol initiated for ${district} district.`);
  };

  const handleIssueAdvisory = (district: string, pathogen: string) => {
    showToast(`Targeted SMS & WhatsApp Farmer Advisory broadcast to all registered livestock holders in ${district} for ${pathogen}.`);
  };

  const handleResolve = (id: string, district: string) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, actionStatus: 'Resolved', severity: 'GREEN' } : a))
    );
    showToast(`Alert for ${district} marked as Resolved and normalized to baseline surveillance.`);
  };

  return (
    <div className="space-y-6 sm:space-y-8 pb-12">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-xl border border-teal-500/40 flex items-center gap-3 animate-slideIn">
          <CheckCircle2 className="w-5 h-5 text-teal-400 shrink-0" />
          <span className="text-xs sm:text-sm font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-teal-950 p-6 sm:p-8 text-white shadow-xl border border-slate-800">
        <div className="absolute right-0 top-0 translate-x-8 -translate-y-8 opacity-10 pointer-events-none">
          <BellRing className="w-72 h-72 text-red-500" />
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
        </div>
      </div>

      {/* 4 Summary KPI Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* RED Alerts */}
        <div className="bg-red-50/40 rounded-2xl sm:rounded-3xl p-4 sm:p-5 border border-red-200 shadow-2xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-red-700">
              {page.kpis.redAlerts}
            </span>
            <div className="w-8 h-8 rounded-xl bg-red-100 text-red-700 flex items-center justify-center border border-red-200">
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-red-950">{redCount}</div>
          <span className="text-[11px] text-red-700 font-bold inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-red-600 animate-ping" />
            <span>Immediate Action Required</span>
          </span>
        </div>

        {/* YELLOW Alerts */}
        <div className="bg-amber-50/40 rounded-2xl sm:rounded-3xl p-4 sm:p-5 border border-amber-200 shadow-2xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-amber-700">
              {page.kpis.yellowAlerts}
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center border border-amber-200">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-amber-950">{yellowCount}</div>
          <span className="text-[11px] text-amber-700 font-medium">Cluster Watch & Triage</span>
        </div>

        {/* GREEN Alerts */}
        <div className="bg-emerald-50/40 rounded-2xl sm:rounded-3xl p-4 sm:p-5 border border-emerald-200 shadow-2xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-emerald-700">
              {page.kpis.greenAlerts}
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center border border-emerald-200">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-950">{greenCount}</div>
          <span className="text-[11px] text-emerald-700 font-medium">Stabilized Baseline</span>
        </div>

        {/* Total Monitored */}
        <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-5 border border-gray-200/90 shadow-2xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-gray-400">
              {page.kpis.totalAlerts}
            </span>
            <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center border border-slate-200">
              <BellRing className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-gray-900">{totalCount}</div>
          <span className="text-[11px] text-gray-500 font-medium">State Surveillance Matrix</span>
        </div>
      </div>

      {/* Control & Filter Strip */}
      <div className="bg-white rounded-3xl p-5 border border-gray-200/90 shadow-2xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Severity Filters */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => setSelectedSeverity('ALL')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                selectedSeverity === 'ALL'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {page.filters.allSeverities}
            </button>

            <button
              type="button"
              onClick={() => setSelectedSeverity('RED')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
                selectedSeverity === 'RED'
                  ? 'bg-red-600 text-white shadow-xs'
                  : 'bg-red-50 text-red-700 border border-red-200 hover:bg-red-100'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-red-400" />
              <span>{page.filters.red}</span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedSeverity('YELLOW')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
                selectedSeverity === 'YELLOW'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              <span>{page.filters.yellow}</span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedSeverity('GREEN')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
                selectedSeverity === 'GREEN'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>{page.filters.green}</span>
            </button>
          </div>

          {/* Alert Type Selector */}
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-gray-400 shrink-0" />
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value as any)}
              aria-label="Filter Alert Type"
              className="text-xs font-bold bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 text-gray-800 focus:outline-hidden focus:ring-2 focus:ring-teal-500/30"
            >
              <option value="ALL">{page.filters.allTypes}</option>
              <option value="High Disease Risk">{page.filters.highRisk}</option>
              <option value="Low Vaccination Coverage">{page.filters.lowVaccination}</option>
              <option value="Increase In Disease Reports">{page.filters.increaseReports}</option>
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

      {/* Alerts Stream List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg sm:text-xl font-black text-gray-900 flex items-center gap-2">
            <Radio className="w-5 h-5 text-red-600 animate-pulse" />
            <span>Active Epidemiological Early Warnings ({filteredAlerts.length})</span>
          </h2>
          <span className="text-xs font-bold text-gray-400">Rule-Based Trigger Engine</span>
        </div>

        <div className="space-y-4">
          {filteredAlerts.map((alert) => {
            const sev = SEVERITY_STYLES[alert.severity];
            const typeConf = ALERT_TYPE_CONFIG[alert.alertType];
            const SevIcon = sev.icon;
            const TypeIcon = typeConf.icon;

            return (
              <div
                key={alert.id}
                className={`rounded-3xl border-2 p-5 sm:p-7 shadow-xs transition-all flex flex-col justify-between space-y-4 hover:shadow-md ${sev.bg} ${sev.border}`}
              >
                {/* Header: Title, District, Date & Severity Badges */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-gray-200/80 pb-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {/* Severity Badge */}
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase border shadow-2xs ring-1 ${sev.badgeBg}`}
                      >
                        <SevIcon className="w-3.5 h-3.5" />
                        <span>{alert.severity} SEVERITY</span>
                      </span>

                      {/* Alert Type Badge */}
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold border ${typeConf.badgeClass}`}
                      >
                        <TypeIcon className="w-3.5 h-3.5" />
                        <span>{alert.alertType}</span>
                      </span>

                      {/* AI-Assisted Prediction Attribution Badge */}
                      {(alert.alertType === 'High Disease Risk' || alert.district.toLowerCase() === 'satara') && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-indigo-50 text-indigo-800 border border-indigo-200 shadow-2xs">
                          <BrainCircuit className="w-3.5 h-3.5 text-indigo-600" />
                          <span>AI-ASSISTED PREDICTION</span>
                        </span>
                      )}

                      {/* Action Status Badge */}
                      <span
                        className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md border ${
                          alert.actionStatus === 'Active'
                            ? 'bg-red-600 text-white border-red-700'
                            : alert.actionStatus === 'Under Action'
                            ? 'bg-amber-500 text-white border-amber-600'
                            : 'bg-emerald-600 text-white border-emerald-700'
                        }`}
                      >
                        STATUS: {alert.actionStatus.toUpperCase()}
                      </span>
                    </div>

                    <h3 className="font-extrabold text-base sm:text-xl text-gray-900 leading-snug pt-1">
                      {alert.title}
                    </h3>
                  </div>

                  {/* District & Date Metadata */}
                  <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 sm:gap-4 text-xs text-gray-600 font-semibold bg-white p-2.5 rounded-2xl border border-gray-200/80 shrink-0">
                    <span className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-red-500" />
                      <span className="font-black text-gray-900">{alert.district} District</span>
                    </span>
                    <span className="hidden sm:inline text-gray-300">|</span>
                    <span className="flex items-center gap-1.5 text-gray-500">
                      <Calendar className="w-3.5 h-3.5 text-teal-600" />
                      <span>{alert.date}</span>
                    </span>
                  </div>
                </div>

                {/* Body Details: Trigger Metric, Target Population, Pathogen */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  {/* Metric Pill */}
                  <div className="p-3 rounded-2xl bg-white border border-gray-200/90 shadow-2xs space-y-1">
                    <span className="text-gray-400 font-bold uppercase text-[10px] block">
                      {page.card.triggerMetric}
                    </span>
                    <div className="font-black text-sm text-red-700">{alert.metricValue}</div>
                    <p className="text-[11px] text-gray-500 leading-tight">
                      {alert.triggerCondition}
                    </p>
                  </div>

                  {/* Affected Species */}
                  <div className="p-3 rounded-2xl bg-white border border-gray-200/90 shadow-2xs space-y-1">
                    <span className="text-gray-400 font-bold uppercase text-[10px] block">
                      {page.card.affectedSpecies}
                    </span>
                    <div className="font-bold text-sm text-gray-900">{alert.affectedSpecies}</div>
                    <span className="text-[11px] text-gray-500 block">Grassroots Herd Exposure</span>
                  </div>

                  {/* Pathogen Identification */}
                  <div className="p-3 rounded-2xl bg-white border border-gray-200/90 shadow-2xs space-y-1">
                    <span className="text-gray-400 font-bold uppercase text-[10px] block">
                      {page.card.pathogen}
                    </span>
                    <div className="font-extrabold text-sm text-teal-950">{alert.pathogen}</div>
                    <span className="text-[11px] text-teal-700 font-semibold block">Laboratory Surveillance Validated</span>
                  </div>
                </div>

                {/* Mandated Strategic Recommendation */}
                <div className="p-4 rounded-2xl bg-slate-900 text-white space-y-1.5 border border-slate-800">
                  <span className="text-teal-300 font-bold uppercase text-[10px] tracking-wider block">
                    {page.card.recommendation}:
                  </span>
                  <p className="text-xs sm:text-sm text-slate-100 font-medium leading-relaxed">
                    {alert.recommendation}
                  </p>
                </div>

                {/* Action Bar */}
                <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-gray-200/60">
                  <div className="text-[11px] text-gray-500 font-mono">
                    ID: {alert.id.toUpperCase()} • Protocol: RULE_ENGINE_V2 + AI_RISK_HYBRID • Human-in-the-Loop Validated
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {alert.actionStatus !== 'Under Action' && alert.actionStatus !== 'Resolved' && (
                      <button
                        type="button"
                        onClick={() => handleAcknowledge(alert.id, alert.district)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-xs transition-colors"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>{page.card.acknowledgeBtn}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleIssueAdvisory(alert.district, alert.pathogen)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-gray-200 hover:bg-teal-50 text-teal-900 font-bold text-xs shadow-2xs transition-colors"
                    >
                      <Megaphone className="w-3.5 h-3.5 text-teal-600" />
                      <span>{page.card.issueAdvisoryBtn}</span>
                    </button>

                    {alert.actionStatus !== 'Resolved' && (
                      <button
                        type="button"
                        onClick={() => handleResolve(alert.id, alert.district)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-colors"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{page.card.resolvedBtn}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

