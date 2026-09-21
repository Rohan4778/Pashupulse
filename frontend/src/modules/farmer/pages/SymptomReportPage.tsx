import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Stethoscope,
  ArrowRight,
  Mic,
  Camera,
  CheckCircle2,
  AlertCircle,
  PhoneCall,
  ShieldAlert,
  Activity,
  UserCheck,
  ClipboardList,
  Sparkles,
  RotateCcw,
  Wifi,
  WifiOff,
  RefreshCw,
  Database,
  CloudOff,
  Clock,
  Trash2,
  Layers,
} from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useFarmerStore } from '../store/useFarmerStore';
import { SymptomCard } from '../components/SymptomCard';
import { TriageEvaluation, SymptomReport } from '../types/farmer.types';
import { connectivityService, ConnectivityState } from '../../../services/offline/ConnectivityService';
import { offlineReportStore, QueuedDiseaseReport } from '../../../services/offline/OfflineReportStore';
import { syncManager, SyncManagerState } from '../../../services/offline/SyncManager';

export const SymptomReportPage: React.FC = () => {
  const { t } = useLanguage();
  const { animals, submitSymptomReport } = useFarmerStore();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const reportTexts = t.farmerModule.report;
  const initialAnimalId = searchParams.get('animalId') || (animals[0]?.id ?? '');

  const [selectedAnimalId, setSelectedAnimalId] = useState<string>(initialAnimalId);
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>(['notEating']);
  const [description, setDescription] = useState('');
  const [voiceRecorded, setVoiceRecorded] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Online Triage result state
  const [triageResult, setTriageResult] = useState<TriageEvaluation | null>(null);
  const [submittedCase, setSubmittedCase] = useState<SymptomReport | null>(null);

  // Offline sync & connectivity state
  const [connectivity, setConnectivity] = useState<ConnectivityState>(connectivityService.getState());
  const [syncState, setSyncState] = useState<SyncManagerState>(syncManager.getState());
  const [queuedReports, setQueuedReports] = useState<QueuedDiseaseReport[]>([]);
  const [showQueueDrawer, setShowQueueDrawer] = useState(false);
  const [offlineSubmittedReport, setOfflineSubmittedReport] = useState<QueuedDiseaseReport | null>(null);

  const loadQueuedReports = async () => {
    try {
      const reports = await offlineReportStore.getAllReports();
      setQueuedReports(reports);
    } catch (err) {
      console.error('Failed to load offline reports:', err);
    }
  };

  useEffect(() => {
    const unsubConn = connectivityService.subscribe(setConnectivity);
    const unsubSync = syncManager.subscribe((state) => {
      setSyncState(state);
      loadQueuedReports();
    });
    loadQueuedReports();

    return () => {
      unsubConn();
      unsubSync();
    };
  }, []);

  const symptomList = [
    { id: 'notEating', label: reportTexts.symptoms.notEating, emoji: '🌾' },
    { id: 'fever', label: reportTexts.symptoms.fever, emoji: '🌡️' },
    { id: 'cough', label: reportTexts.symptoms.cough, emoji: '💨' },
    { id: 'diarrhea', label: reportTexts.symptoms.diarrhea, emoji: '💧' },
    { id: 'weakness', label: reportTexts.symptoms.weakness, emoji: '🛋️' },
    { id: 'eyeProblem', label: reportTexts.symptoms.eyeProblem, emoji: '👁️' },
    { id: 'skinProblem', label: reportTexts.symptoms.skinProblem, emoji: '🔴' },
    { id: 'difficultyWalking', label: reportTexts.symptoms.difficultyWalking, emoji: '🦵' },
    { id: 'other', label: reportTexts.symptoms.other, emoji: '❓' },
  ];

  const handleToggleSymptom = (id: string) => {
    setSelectedSymptoms((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
    setErrorMsg(null);
  };

  const handleVoiceRecord = () => {
    if (voiceRecorded) {
      setVoiceRecorded(false);
      return;
    }
    setIsRecording(true);
    setTimeout(() => {
      setIsRecording(false);
      setVoiceRecorded(true);
    }, 2000);
  };

  const handleToggleSimulateOffline = () => {
    connectivityService.toggleSimulateOffline();
  };

  const handleManualSync = async () => {
    await syncManager.syncPendingReports();
    await loadQueuedReports();
  };

  const handleRetryReport = async (clientReportId: string) => {
    await syncManager.retryReport(clientReportId);
    await loadQueuedReports();
  };

  const handleClearSyncedReports = async () => {
    const synced = queuedReports.filter((r) => r.status === 'SYNCED');
    for (const report of synced) {
      await offlineReportStore.removeReport(report.clientReportId);
    }
    await loadQueuedReports();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!selectedAnimalId) {
      setErrorMsg('Please select an animal.');
      return;
    }

    if (selectedSymptoms.length === 0) {
      setErrorMsg('Please select at least one symptom.');
      return;
    }

    const animalObj = animals.find((a) => a.id === selectedAnimalId);
    if (!animalObj) return;

    const isOnline = connectivityService.isOnline();

    if (!isOnline) {
      // OFFLINE SUBMISSION PATH
      setIsSubmitting(true);
      try {
        const clientReportId =
          typeof crypto !== 'undefined' && crypto.randomUUID
            ? crypto.randomUUID()
            : `offline-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;

        const queuedReport: QueuedDiseaseReport = {
          clientReportId,
          createdAt: new Date().toISOString(),
          status: 'PENDING',
          retryCount: 0,
          payload: {
            animalId: animalObj.id,
            animalName: animalObj.name,
            animalType: animalObj.type,
            symptoms: selectedSymptoms,
            description: description.trim() || 'Urgent symptom report submitted via mobile portal.',
            voiceNoteDuration: voiceRecorded ? '0:14' : undefined,
            latitude: 17.6805,
            longitude: 74.0183,
          },
        };

        await offlineReportStore.saveReport(queuedReport);
        await loadQueuedReports();
        setOfflineSubmittedReport(queuedReport);
      } catch (err: any) {
        setErrorMsg(err?.message || 'Failed to save report to local offline storage.');
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    // ONLINE SUBMISSION PATH
    setIsSubmitting(true);

    try {
      const result = await submitSymptomReport({
        animalId: animalObj.id,
        animalName: animalObj.name,
        animalType: animalObj.type,
        animalCategory: animalObj.animalCategory,
        customAnimalName: animalObj.customAnimalName,
        symptoms: selectedSymptoms,
        description: description.trim() || 'Urgent symptom report submitted via mobile portal.',
        voiceNoteDuration: voiceRecorded ? '0:14' : undefined,
      });

      setSubmittedCase(result.report);
      if (result.triage) {
        setTriageResult(result.triage);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to submit report. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetForm = () => {
    setTriageResult(null);
    setSubmittedCase(null);
    setOfflineSubmittedReport(null);
    setSelectedSymptoms(['notEating']);
    setDescription('');
    setVoiceRecorded(false);
  };

  const pendingCount = queuedReports.filter(
    (r) => r.status === 'PENDING' || r.status === 'SYNCING'
  ).length;

  // 1. If Offline Receipt View
  if (offlineSubmittedReport) {
    return (
      <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in duration-300">
        <div className="bg-white rounded-3xl border border-amber-200/90 shadow-sm p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-5">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center">
                <CloudOff className="w-7 h-7" />
              </div>
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-gray-900">
                  Report Saved Locally (Offline)
                </h2>
                <p className="text-xs sm:text-sm text-gray-500">
                  Guaranteed storage in browser IndexedDB. Zero data loss in disconnected field areas.
                </p>
              </div>
            </div>

            <span className="px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider bg-amber-100 text-amber-900 border border-amber-300 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              Pending Network Sync
            </span>
          </div>

          <div className="rounded-2xl bg-slate-900 text-white p-5 sm:p-6 space-y-4 shadow-md">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Database className="w-5 h-5 text-amber-400" />
                <span className="text-xs sm:text-sm font-bold tracking-wide uppercase text-slate-300">
                  Local Queue Record
                </span>
              </div>
              <span className="text-xs font-mono text-slate-400">
                DB: pashupulse-offline-db
              </span>
            </div>

            <div className="space-y-2 text-xs sm:text-sm">
              <div className="flex justify-between py-1 border-b border-slate-800">
                <span className="text-slate-400">Client Report ID (Idempotency Key):</span>
                <span className="font-mono text-amber-300 font-bold break-all">
                  {offlineSubmittedReport.clientReportId}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800">
                <span className="text-slate-400">Affected Animal:</span>
                <span className="text-slate-200 font-bold">
                  {offlineSubmittedReport.payload.animalName} ({offlineSubmittedReport.payload.animalType})
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800">
                <span className="text-slate-400">Reported Symptoms:</span>
                <span className="text-slate-200 font-medium">
                  {offlineSubmittedReport.payload.symptoms.join(', ')}
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-400">Recorded Timestamp:</span>
                <span className="text-slate-300 font-mono">
                  {new Date(offlineSubmittedReport.createdAt).toLocaleString()}
                </span>
              </div>
            </div>

            <div className="bg-amber-950/60 border border-amber-500/40 rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-amber-200">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-amber-300">Sync Behavior: </span>
                This report is stored securely on your local device. As soon as connectivity to the PashuPulse server is restored, it will automatically transmit to the Backend Sync Gateway, undergo deterministic clinical triage, generate an authoritative surveillance case, and notify the designated field veterinary officer.
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            {connectivity.isSimulated && (
              <button
                type="button"
                onClick={() => {
                  connectivityService.setSimulateOffline(false);
                  syncManager.syncPendingReports();
                  navigate('/farmer/cases');
                }}
                className="flex-1 min-w-[200px] py-3.5 px-5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-md transition-all active:scale-98"
              >
                <Wifi className="w-4 h-4" />
                <span>Re-enable Online & Auto-Sync</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleResetForm}
              className="py-3.5 px-5 rounded-2xl bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold text-sm flex items-center gap-2 transition-all"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Report Another Problem</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('/farmer')}
              className="py-3.5 px-4 rounded-2xl bg-gray-50 hover:bg-gray-100 text-gray-600 font-semibold text-sm transition-all border border-gray-200"
            >
              Farmer Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 2. If an online case has been triaged, render the actual Triage Evaluation Result
  if (submittedCase) {
    const riskScore = triageResult?.riskScore ?? 85;
    const priority = triageResult?.priority ?? submittedCase.status;
    const suspected = triageResult?.aiSuggestion?.suspectedConditions?.[0];
    const checks = triageResult?.aiSuggestion?.recommendedChecks || [];
    const actions = triageResult?.aiSuggestion?.suggestedActions || [];

    const isCritical = riskScore >= 80 || priority === 'critical';
    const isUrgent = riskScore >= 50 && riskScore < 80;

    const isGeminiAi =
      triageResult?.assessmentSource === 'AI_GEMINI' ||
      triageResult?.assessmentSource === 'GEMINI' ||
      triageResult?.aiSuggestion?.assessmentSource === 'AI_GEMINI' ||
      triageResult?.aiSuggestion?.assessmentSource === 'GEMINI' ||
      triageResult?.aiProvider === 'GEMINI' ||
      triageResult?.aiProvider === 'GOOGLE_GEMINI';

    const aiModel = triageResult?.aiModel || triageResult?.aiSuggestion?.aiModel || 'gemini-3.5-flash-lite';
    const confidence = triageResult?.confidence || triageResult?.aiSuggestion?.confidence;
    const overallAssessment = triageResult?.overallAssessment || triageResult?.aiSuggestion?.overallAssessment;
    const reasoning = triageResult?.reasoning || triageResult?.aiSuggestion?.reasoning;
    const disclaimer = triageResult?.disclaimer || triageResult?.aiSuggestion?.disclaimer ||
      'AI-assisted veterinary syndromic assessment. Final diagnosis and treatment decisions require official veterinary evaluation.';

    return (
      <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in duration-300">
        <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-5">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-gray-900">
                  {reportTexts.successMsg}
                </h2>
                <p className="text-xs sm:text-sm text-gray-500">
                  Surveillance Case <span className="font-extrabold text-gray-800">#{submittedCase.id}</span> generated & persisted in Central DB.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span
                className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider ${
                  isCritical
                    ? 'bg-red-100 text-red-800 border border-red-300 animate-pulse'
                    : isUrgent
                    ? 'bg-amber-100 text-amber-800 border border-amber-300'
                    : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                }`}
              >
                {triageResult?.riskLevel || (isCritical ? 'CRITICAL' : 'URGENT')} PRIORITY
              </span>
            </div>
          </div>

          <div className="rounded-2xl bg-slate-900 text-white p-5 sm:p-6 space-y-5 shadow-md">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className={`w-5 h-5 ${isGeminiAi ? 'text-teal-400' : 'text-amber-400'}`} />
                <div>
                  <span className="text-xs sm:text-sm font-bold tracking-wide uppercase text-slate-200 block">
                    {isGeminiAi ? 'AI-Assisted Syndromic Assessment' : 'Deterministic Clinical Triage'}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    {isGeminiAi
                      ? `Powered by Google Gemini (${aiModel})`
                      : 'Central rule-based clinical engine (safe fallback)'}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {isGeminiAi ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-teal-500/20 text-teal-300 border border-teal-500/40">
                    <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse" />
                    AI Source: Gemini ({aiModel})
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                    Fallback: Rule Engine
                  </span>
                )}
                {isGeminiAi && confidence && (
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-800 text-slate-300 border border-slate-700">
                    Confidence: {confidence}
                  </span>
                )}
                <div className="flex items-center gap-1.5 bg-slate-800 px-3 py-1 rounded-full text-xs font-bold text-emerald-400 border border-slate-700">
                  <Activity className="w-3.5 h-3.5" />
                  <span>Risk Score: {riskScore}/100</span>
                </div>
              </div>
            </div>

            {/* AI Clinical Assessment & Rationale if Gemini */}
            {isGeminiAi && (overallAssessment || reasoning) && (
              <div className="bg-teal-950/40 rounded-xl p-4 border border-teal-500/30 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-teal-300 uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5 text-teal-400" />
                  <span>AI Clinical Assessment & Rationale</span>
                </div>
                {overallAssessment && (
                  <p className="text-xs sm:text-sm text-teal-100 font-semibold leading-relaxed">
                    {overallAssessment}
                  </p>
                )}
                {reasoning && reasoning !== overallAssessment && (
                  <p className="text-xs text-slate-300 leading-relaxed font-sans">
                    {reasoning}
                  </p>
                )}
              </div>
            )}

            {suspected && (
              <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="text-sm sm:text-base font-black text-amber-300">
                    🔬 {suspected.condition}
                  </div>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-amber-400/20 text-amber-300">
                    Likelihood: {suspected.likelihood}
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {suspected.reason}
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              {checks.length > 0 && (
                <div className="space-y-2 bg-slate-800/40 p-3.5 rounded-xl border border-slate-800">
                  <div className="font-bold text-slate-200 flex items-center gap-1.5">
                    <ClipboardList className="w-3.5 h-3.5 text-blue-400" />
                    <span>Recommended Clinical Checks</span>
                  </div>
                  <ul className="space-y-1.5 text-slate-400 list-disc list-inside">
                    {checks.map((c, idx) => (
                      <li key={idx} className="leading-tight">{c}</li>
                    ))}
                  </ul>
                </div>
              )}

              {actions.length > 0 && (
                <div className="space-y-2 bg-slate-800/40 p-3.5 rounded-xl border border-slate-800">
                  <div className="font-bold text-slate-200 flex items-center gap-1.5">
                    <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
                    <span>Immediate Biosecurity Actions</span>
                  </div>
                  <ul className="space-y-1.5 text-slate-400 list-disc list-inside">
                    {actions.map((a, idx) => (
                      <li key={idx} className="leading-tight">{a}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-800/90 rounded-xl p-3.5 border border-slate-700">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <UserCheck className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-200">
                    {submittedCase.assignedVetName || 'Dr. Sunita Deshmukh'}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Primary Veterinary Dispensary, Shirwal
                  </div>
                </div>
              </div>

              {submittedCase.assignedVetMobile && (
                <a
                  href={`tel:${submittedCase.assignedVetMobile}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-colors"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span>Call Vet ({submittedCase.assignedVetMobile})</span>
                </a>
              )}
            </div>

            <div className="bg-amber-950/60 border border-amber-500/40 rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-amber-200">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-amber-300">Veterinary Confirmation Required: </span>
                {disclaimer}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/farmer/cases')}
              className="flex-1 min-w-[200px] py-3.5 px-5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-md transition-all active:scale-98"
            >
              <span>View in Case Register</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => navigate('/farmer')}
              className="py-3.5 px-5 rounded-2xl bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold text-sm transition-all"
            >
              Farmer Dashboard
            </button>

            <button
              type="button"
              onClick={handleResetForm}
              className="py-3.5 px-4 rounded-2xl bg-gray-50 hover:bg-gray-100 text-gray-600 font-semibold text-sm flex items-center gap-1.5 transition-all border border-gray-200"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Report Another</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 3. Main Reporting Form View with Connectivity Banner & Queue Drawer
  const isOnline = connectivity.status === 'ONLINE';

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Network Connectivity & Offline Simulation Banner */}
      <div className="rounded-2xl bg-white border border-gray-200/90 shadow-sm p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center ${
              isOnline
                ? 'bg-emerald-100 text-emerald-700'
                : connectivity.isSimulated
                ? 'bg-amber-100 text-amber-700'
                : 'bg-rose-100 text-rose-700'
            }`}
          >
            {isOnline ? (
              <Wifi className="w-5 h-5" />
            ) : connectivity.isSimulated ? (
              <CloudOff className="w-5 h-5" />
            ) : (
              <WifiOff className="w-5 h-5" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-black text-gray-900">
                {isOnline
                  ? 'System Online'
                  : connectivity.isSimulated
                  ? 'Simulated Offline Mode'
                  : 'Network Disconnected'}
              </span>
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  isOnline
                    ? 'bg-emerald-500 animate-pulse'
                    : connectivity.isSimulated
                    ? 'bg-amber-500'
                    : 'bg-rose-500'
                }`}
              />
            </div>
            <p className="text-xs text-gray-500">
              {isOnline
                ? 'Direct sync with Central Surveillance DB & Triage Engine'
                : 'Reports are stored securely in browser IndexedDB until reconnected'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Simulate Offline Toggle Button */}
          <button
            type="button"
            onClick={handleToggleSimulateOffline}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
              connectivity.isSimulated
                ? 'bg-amber-600 text-white border-amber-700 shadow-sm'
                : 'bg-gray-100 hover:bg-gray-200 text-gray-700 border-gray-200'
            }`}
          >
            {connectivity.isSimulated ? 'Exit Offline Simulation' : 'Simulate Offline Mode'}
          </button>

          {/* Offline Queue Badge / Toggle Button */}
          <button
            type="button"
            onClick={() => setShowQueueDrawer((prev) => !prev)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border ${
              pendingCount > 0
                ? 'bg-amber-50 text-amber-900 border-amber-300'
                : 'bg-gray-50 text-gray-700 border-gray-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Queue: {pendingCount}</span>
          </button>

          {/* Sync Now Button */}
          {isOnline && pendingCount > 0 && (
            <button
              type="button"
              disabled={syncState.isSyncing}
              onClick={handleManualSync}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-1.5 shadow-sm transition-all"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncState.isSyncing ? 'animate-spin' : ''}`} />
              <span>{syncState.isSyncing ? 'Syncing...' : 'Sync Now'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Collapsible Queue Details */}
      {showQueueDrawer && (
        <div className="rounded-2xl bg-white border border-gray-200 shadow-sm p-4 space-y-3 animate-in fade-in duration-200">
          <div className="flex items-center justify-between border-b border-gray-100 pb-2.5">
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-brand-medium" />
              <span className="text-xs sm:text-sm font-bold text-gray-900">
                IndexedDB Offline Queue ({queuedReports.length} records)
              </span>
            </div>
            {queuedReports.some((r) => r.status === 'SYNCED') && (
              <button
                type="button"
                onClick={handleClearSyncedReports}
                className="text-xs font-semibold text-gray-500 hover:text-red-600 flex items-center gap-1 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear Synced</span>
              </button>
            )}
          </div>

          {queuedReports.length === 0 ? (
            <p className="text-xs text-gray-500 py-3 text-center">
              No reports stored in local queue. All submissions are up to date.
            </p>
          ) : (
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {queuedReports.map((q) => (
                <div
                  key={q.clientReportId}
                  className="rounded-xl p-3 border border-gray-100 bg-gray-50/80 flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-gray-900">
                        {q.payload.animalName} ({q.payload.animalType})
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                          q.status === 'SYNCED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : q.status === 'SYNCING'
                            ? 'bg-blue-100 text-blue-800 animate-pulse'
                            : q.status === 'FAILED'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {q.status}
                      </span>
                    </div>
                    <div className="font-mono text-[11px] text-gray-500 truncate max-w-xs">
                      ID: {q.clientReportId}
                    </div>
                    {q.serverCaseNumber && (
                      <div className="text-emerald-700 font-bold text-[11px]">
                        Assigned Case: #{q.serverCaseNumber} (Risk: {q.serverRiskScore}/100)
                      </div>
                    )}
                    {q.lastError && (
                      <div className="text-rose-600 text-[11px]">
                        Error: {q.lastError}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {q.status === 'FAILED' && (
                      <button
                        type="button"
                        onClick={() => handleRetryReport(q.clientReportId)}
                        className="px-2.5 py-1 rounded-lg bg-gray-200 hover:bg-gray-300 font-bold text-[11px] text-gray-800"
                      >
                        Retry
                      </button>
                    )}
                    <span className="text-[10px] text-gray-400">
                      {new Date(q.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Header */}
      <div className="space-y-1">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 text-red-700 text-xs font-bold border border-red-200">
          <Stethoscope className="w-3.5 h-3.5" />
          <span>Priority Emergency Triage</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
          {reportTexts.title}
        </h1>
        <p className="text-xs sm:text-sm text-gray-500">{reportTexts.subtitle}</p>
      </div>

      {/* Main Reporting Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Step 1: Select Affected Animal */}
        <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-5 sm:p-6 space-y-3">
          <label className="block text-sm font-bold text-gray-900">
            {reportTexts.selectAnimal} <span className="text-red-500">*</span>
          </label>
          <select
            value={selectedAnimalId}
            onChange={(e) => setSelectedAnimalId(e.target.value)}
            className="block w-full px-4 py-3 text-sm sm:text-base font-bold text-gray-800 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-red-500 focus:bg-white focus:outline-none transition-all"
          >
            {animals.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name} ({a.breed} • {(a.customAnimalName || a.animalCategory || a.type).toUpperCase()}) {a.tagId ? `— Tag: ${a.tagId}` : ''}
              </option>
            ))}
          </select>
        </div>

        {/* Step 2: Select Symptoms (Visual Cards Grid) */}
        <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-5 sm:p-6 space-y-4">
          <div className="space-y-1">
            <h2 className="text-base sm:text-lg font-bold text-gray-900">
              {reportTexts.questionTitle}
            </h2>
            <p className="text-xs text-gray-500">{reportTexts.symptomsHint}</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3.5">
            {symptomList.map((sym) => (
              <SymptomCard
                key={sym.id}
                id={sym.id}
                label={sym.label}
                emoji={sym.emoji}
                selected={selectedSymptoms.includes(sym.id)}
                onToggle={handleToggleSymptom}
              />
            ))}
          </div>
        </div>

        {/* Step 3: Voice Note or Photo UI */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Voice Note Simulation */}
          <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-5 space-y-3 flex flex-col justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2 font-bold text-gray-900 text-sm">
                <Mic className="w-4 h-4 text-brand-medium" />
                <span>{reportTexts.voiceSectionTitle}</span>
              </div>
              <p className="text-xs text-gray-500">{reportTexts.voiceHint}</p>
            </div>

            <div>
              <button
                type="button"
                onClick={handleVoiceRecord}
                className={`w-full py-3 px-4 rounded-2xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all ${
                  isRecording
                    ? 'bg-red-600 text-white animate-pulse'
                    : voiceRecorded
                    ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                    : 'bg-gray-100 hover:bg-gray-200 text-gray-800'
                }`}
              >
                <Mic className="w-4 h-4" />
                <span>
                  {isRecording
                    ? reportTexts.voiceRecording
                    : voiceRecorded
                    ? reportTexts.voiceRecordedSuccess
                    : reportTexts.voiceRecordBtn}
                </span>
              </button>
            </div>
          </div>

          {/* Photo Description Helper */}
          <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-5 space-y-3 flex flex-col justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2 font-bold text-gray-900 text-sm">
                <Camera className="w-4 h-4 text-brand-medium" />
                <span>{reportTexts.photoSectionTitle}</span>
              </div>
              <p className="text-xs text-gray-500">{reportTexts.photoHint}</p>
            </div>

            <div className="p-3 rounded-2xl bg-gray-50 border border-gray-200 text-xs text-gray-600 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Camera photo attachment ready on mobile</span>
            </div>
          </div>
        </div>

        {/* Step 4: Text Description */}
        <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-5 sm:p-6 space-y-2">
          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
            {reportTexts.descSectionTitle}
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={reportTexts.descPlaceholder}
            className="block w-full px-4 py-3 text-sm bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-red-500 focus:bg-white focus:outline-none transition-all"
          />
        </div>

        {/* Error notification */}
        {errorMsg && (
          <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-center gap-2 font-bold">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Emergency Call-out */}
        <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-[11px] sm:text-xs text-amber-900 flex items-start gap-2.5">
          <PhoneCall className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <span>{reportTexts.emergencyNotice}</span>
        </div>

        {/* Submit Button (adapts to Online vs Offline) */}
        <button
          type="submit"
          disabled={isSubmitting}
          className={`w-full py-4 px-6 rounded-2xl text-white font-extrabold text-sm sm:text-base shadow-lg flex items-center justify-center gap-2 transition-all active:scale-98 ${
            isOnline
              ? 'bg-red-600 hover:bg-red-700 disabled:bg-red-400 shadow-red-600/20'
              : 'bg-amber-600 hover:bg-amber-700 disabled:bg-amber-400 shadow-amber-600/20'
          }`}
        >
          {isOnline ? <Stethoscope className="w-5 h-5" /> : <Database className="w-5 h-5" />}
          <span>
            {isSubmitting
              ? isOnline
                ? 'Evaluating Clinical Triage...'
                : 'Saving to Offline Queue...'
              : isOnline
              ? reportTexts.submitBtn
              : 'Save Report Offline (Local IndexedDB)'}
          </span>
          <ArrowRight className="w-5 h-5" />
        </button>
      </form>
    </div>
  );
};
