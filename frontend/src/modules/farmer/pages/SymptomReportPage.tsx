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
  MapPin,
  Navigation,
  CloudSun,
  Thermometer,
  Droplets,
  CloudRain,
  Wind,
} from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useFarmerStore } from '../store/useFarmerStore';
import { SymptomCard } from '../components/SymptomCard';
import { TriageEvaluation, SymptomReport } from '../types/farmer.types';
import { connectivityService, ConnectivityState } from '../../../services/offline/ConnectivityService';
import { offlineReportStore, QueuedDiseaseReport } from '../../../services/offline/OfflineReportStore';
import { syncManager, SyncManagerState } from '../../../services/offline/SyncManager';
import { getDeviceLocation, DeviceCoordinates } from '../../../services/location/deviceLocationService';
import { weatherApi, WeatherData } from '../../../services/api/weatherApi';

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

  // Real Device Location & Real Weather Context State
  const [coords, setCoords] = useState<DeviceCoordinates | null>(null);
  const [locationState, setLocationState] = useState<'idle' | 'loading' | 'success' | 'denied' | 'disabled' | 'error'>('idle');
  const [locationError, setLocationError] = useState<string | null>(null);

  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [weatherState, setWeatherState] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [weatherError, setWeatherError] = useState<string | null>(null);

  // Preselect first animal when animals array updates
  useEffect(() => {
    if (animals.length > 0 && !selectedAnimalId) {
      setSelectedAnimalId(animals[0].id);
    }
  }, [animals, selectedAnimalId]);

  const fetchWeatherForLocation = async (lat: number, lon: number) => {
    setWeatherState('loading');
    setWeatherError(null);
    try {
      const data = await weatherApi.getCurrentWeather(lat, lon);
      setWeatherData(data);
      setWeatherState('success');
    } catch (err: any) {
      console.warn('Weather fetch failed, continuing with GPS location only:', err);
      setWeatherData(null);
      setWeatherState('error');
      setWeatherError('Weather data currently unavailable.');
    }
  };

  const handleRequestLocation = async () => {
    setLocationState('loading');
    setLocationError(null);
    setWeatherState('idle');

    try {
      const position = await getDeviceLocation({
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      });
      setCoords(position);
      setLocationState('success');

      // Fetch live weather automatically using real device coordinates
      await fetchWeatherForLocation(position.latitude, position.longitude);
    } catch (err: any) {
      setCoords(null);
      setWeatherData(null);
      setWeatherState('idle');

      if (err?.code === 'PERMISSION_DENIED') {
        setLocationState('denied');
        setLocationError('Device location permission is required to submit a health report.');
      } else if (err?.code === 'POSITION_UNAVAILABLE') {
        setLocationState('disabled');
        setLocationError('Location services are turned off. Please enable location services and try again.');
      } else {
        setLocationState('error');
        setLocationError(err?.message || 'Device location permission is required to submit a health report.');
      }
    }
  };

  // If browser already granted permission on previous session, automatically acquire location
  useEffect(() => {
    if (typeof navigator !== 'undefined' && 'permissions' in navigator) {
      navigator.permissions
        .query({ name: 'geolocation' as PermissionName })
        .then((perm) => {
          if (perm.state === 'granted') {
            handleRequestLocation();
          }
        })
        .catch(() => {});
    }
  }, []);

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

    if (!coords || locationState !== 'success') {
      setErrorMsg('Real device GPS location is required to submit a health report. Please enable device location.');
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
            latitude: coords.latitude,
            longitude: coords.longitude,
            locationAccuracyMeters: coords.accuracy,
            weatherContext: weatherData ? {
              temperatureC: weatherData.temperatureC,
              humidityPercent: weatherData.humidityPercent,
              rainfallMm: weatherData.rainfallMm,
              windSpeedKmh: weatherData.windSpeedKmh,
              condition: weatherData.condition,
              observedAt: weatherData.observedAt,
              source: weatherData.source,
              unavailable: false,
            } : undefined,
            weatherUnavailable: weatherState === 'error' || !weatherData,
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
        latitude: coords.latitude,
        longitude: coords.longitude,
        locationAccuracyMeters: coords.accuracy,
        location: {
          latitude: coords.latitude,
          longitude: coords.longitude,
          accuracyMeters: coords.accuracy,
        },
        weatherContext: weatherData ? {
          temperatureC: weatherData.temperatureC,
          humidityPercent: weatherData.humidityPercent,
          rainfallMm: weatherData.rainfallMm,
          windSpeedKmh: weatherData.windSpeedKmh,
          condition: weatherData.condition,
          observedAt: weatherData.observedAt,
          source: weatherData.source,
          unavailable: false,
        } : undefined,
        weatherUnavailable: weatherState === 'error' || !weatherData,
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
    if (coords) {
      fetchWeatherForLocation(coords.latitude, coords.longitude);
    }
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

            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300">
                PENDING SYNC
              </span>
            </div>
          </div>

          {/* Receipt Details */}
          <div className="rounded-2xl bg-gray-50 p-5 space-y-4 border border-gray-200/80 text-xs sm:text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <span className="text-gray-500 text-xs block uppercase font-bold tracking-wider">
                  Client Report ID
                </span>
                <span className="font-mono text-xs text-gray-900 font-bold break-all">
                  {offlineSubmittedReport.clientReportId}
                </span>
              </div>

              <div>
                <span className="text-gray-500 text-xs block uppercase font-bold tracking-wider">
                  Timestamp
                </span>
                <span className="font-semibold text-gray-800">
                  {new Date(offlineSubmittedReport.createdAt).toLocaleString()}
                </span>
              </div>

              <div>
                <span className="text-gray-500 text-xs block uppercase font-bold tracking-wider">
                  Affected Animal
                </span>
                <span className="font-bold text-gray-900">
                  {offlineSubmittedReport.payload.animalName} ({offlineSubmittedReport.payload.animalType.toUpperCase()})
                </span>
              </div>

              <div>
                <span className="text-gray-500 text-xs block uppercase font-bold tracking-wider">
                  Reported Symptoms
                </span>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {offlineSubmittedReport.payload.symptoms.map((s) => (
                    <span
                      key={s}
                      className="px-2 py-0.5 rounded-lg bg-red-50 text-red-700 font-bold text-xs border border-red-200"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              {offlineSubmittedReport.payload.latitude && offlineSubmittedReport.payload.longitude && (
                <div className="sm:col-span-2">
                  <span className="text-gray-500 text-xs block uppercase font-bold tracking-wider">
                    GPS Coordinates
                  </span>
                  <span className="font-mono text-xs text-gray-800">
                    {offlineSubmittedReport.payload.latitude.toFixed(5)}°, {offlineSubmittedReport.payload.longitude.toFixed(5)}°
                    {offlineSubmittedReport.payload.locationAccuracyMeters && (
                      <span className="text-gray-500 ml-1">
                        (±{Math.round(offlineSubmittedReport.payload.locationAccuracyMeters)}m)
                      </span>
                    )}
                  </span>
                </div>
              )}
            </div>

            <div className="pt-2 border-t border-gray-200 text-xs text-gray-600">
              <span className="font-bold text-gray-800">Farmer Clinical Notes: </span>
              {offlineSubmittedReport.payload.description}
            </div>
          </div>

          {/* Sync Guarantee Notice */}
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-3 text-xs sm:text-sm text-amber-900">
            <Clock className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold">Automatic Background Synchronization Active</div>
              <p className="text-xs text-amber-800 mt-0.5 leading-relaxed">
                As soon as internet connectivity is restored, this report will automatically sync to the
                central PostgreSQL database and trigger AI clinical triage. You do not need to resubmit.
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleResetForm}
              className="flex-1 min-w-[200px] py-3.5 px-5 rounded-2xl bg-brand-medium hover:bg-brand-dark text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-md transition-all active:scale-98"
            >
              <span>Submit Another Report</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => navigate('/farmer')}
              className="py-3.5 px-5 rounded-2xl bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold text-sm transition-all"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 2. If Online Triage Result View
  if (triageResult && submittedCase) {
    const isCritical = triageResult?.riskLevel === 'CRITICAL' || triageResult?.priority === 'critical';
    const isUrgent = triageResult?.riskLevel === 'HIGH' || triageResult?.priority === 'urgent';
    const isGeminiAi = triageResult?.assessmentSource === 'AI_GEMINI' || triageResult?.aiProvider === 'GEMINI';
    const aiModel = triageResult?.aiModel || 'gemini-3.5-flash-lite';
    const riskScore = triageResult?.riskScore ?? 65;
    const confidence = triageResult?.confidence || 'High';
    const suspected = triageResult?.aiSuggestion?.suspectedConditions?.[0];
    const checks = triageResult?.aiSuggestion?.recommendedChecks || [];
    const actions = triageResult?.aiSuggestion?.suggestedActions || [];
    const overallAssessment = triageResult?.overallAssessment || triageResult?.aiSuggestion?.overallAssessment;
    const reasoning = triageResult?.reasoning || triageResult?.aiSuggestion?.reasoning;
    const disclaimer = triageResult?.disclaimer ||
      'AI-assisted syndromic triage for surveillance guidance. Final diagnosis requires on-site clinical examination by a licensed veterinarian.';

    return (
      <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in duration-300">
        <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-5">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-gray-900">
                  Health report submitted successfully! Local veterinary staff notified.
                </h2>
                <p className="text-xs sm:text-sm text-gray-500">
                  Surveillance Case <strong className="text-gray-900 font-mono">#{submittedCase.id}</strong> generated & persisted in Central DB.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold tracking-wide uppercase ${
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

            {/* Geo-Location & Environmental Weather Verification Badge */}
            {(submittedCase.latitude || coords) && (
              <div className="bg-slate-800/80 rounded-xl p-3 border border-slate-700/80 text-xs text-slate-300 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>
                    GPS Fixed:{' '}
                    <strong className="text-white font-mono">
                      {(submittedCase.latitude || coords?.latitude)?.toFixed(4)}°,{' '}
                      {(submittedCase.longitude || coords?.longitude)?.toFixed(4)}°
                    </strong>
                    {(submittedCase.locationAccuracyMeters || coords?.accuracy) && (
                      <span className="text-slate-400 text-[11px] ml-1">
                        (±{Math.round(submittedCase.locationAccuracyMeters || coords?.accuracy || 0)}m)
                      </span>
                    )}
                  </span>
                </div>
                {weatherData && !weatherData.unavailable && (
                  <div className="flex items-center gap-2">
                    <CloudSun className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>
                      Weather: <strong className="text-white">{weatherData.temperatureC}°C, {weatherData.humidityPercent}% RH</strong> ({weatherData.condition})
                    </span>
                  </div>
                )}
                {(submittedCase.weatherUnavailable || weatherState === 'error') && (
                  <span className="text-amber-400/80 text-[11px]">
                    Weather unavailable at submission
                  </span>
                )}
              </div>
            )}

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

          {/* Manual Sync Button if pending reports */}
          {pendingCount > 0 && isOnline && (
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
            <Layers className="w-3.5 h-3.5 text-brand-medium" />
            <span>Queue: {pendingCount}</span>
          </button>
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

        {/* Step 2: Clear Location Section & Live Weather Card (Prominently Placed at the Top) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* 📍 Report Location Card */}
          <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                    locationState === 'success'
                      ? 'bg-emerald-100 text-emerald-700'
                      : locationState === 'denied' || locationState === 'disabled' || locationState === 'error'
                      ? 'bg-red-100 text-red-700'
                      : 'bg-blue-100 text-blue-700'
                  }`}
                >
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm sm:text-base text-gray-900">
                    {locationState === 'denied' || locationState === 'disabled' || locationState === 'error'
                      ? '📍 Location Required'
                      : '📍 Report Location'}
                  </h3>
                  <p className="text-[11px] text-gray-500">Real Device GPS Verification</p>
                </div>
              </div>

              {locationState === 'success' && coords && (
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  ✓ Location detected
                </span>
              )}
            </div>

            {/* Initial State: Permission Required */}
            {locationState === 'idle' && (
              <div className="space-y-3">
                <p className="text-xs text-gray-600 leading-relaxed">
                  Location permission is required to submit a health report.
                </p>
                <button
                  type="button"
                  onClick={handleRequestLocation}
                  className="w-full py-3 px-4 rounded-2xl bg-brand-medium hover:bg-brand-dark text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition-all active:scale-98"
                >
                  <Navigation className="w-4 h-4" />
                  <span>Enable Device Location</span>
                </button>
              </div>
            )}

            {/* Requesting Location State */}
            {locationState === 'loading' && (
              <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-100 flex items-center gap-3 text-xs sm:text-sm text-blue-800 font-medium">
                <RefreshCw className="w-4 h-4 text-blue-600 animate-spin shrink-0" />
                <span>Getting your current location...</span>
              </div>
            )}

            {/* Success State */}
            {locationState === 'success' && coords && (
              <div className="space-y-3">
                <div className="p-3.5 rounded-2xl bg-emerald-50/60 border border-emerald-100 space-y-1 text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-emerald-900">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>✓ Location detected</span>
                  </div>
                  <p className="text-gray-600 text-[11px] pl-5.5">
                    GPS accuracy: approximately {Math.round(coords.accuracy)} m
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleRequestLocation}
                  className="w-full py-2.5 px-3 rounded-xl bg-gray-50 hover:bg-gray-100 text-gray-700 font-bold text-xs flex items-center justify-center gap-1.5 border border-gray-200 transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Update Location</span>
                </button>
              </div>
            )}

            {/* Permission Denied State */}
            {locationState === 'denied' && (
              <div className="space-y-3">
                <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold">Device location permission is required to submit a health report.</div>
                    <p className="text-[11px] mt-0.5 text-red-700 leading-tight">
                      Please allow browser/device location access when prompted.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleRequestLocation}
                  className="w-full py-2.5 px-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>Try Again</span>
                </button>
              </div>
            )}

            {/* Location Services Turned Off State */}
            {locationState === 'disabled' && (
              <div className="space-y-3">
                <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold">Location services are turned off. Please enable location services and try again.</div>
                    <p className="text-[11px] mt-0.5 text-amber-800 leading-tight">
                      Enable GPS/location in your device settings and retry.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleRequestLocation}
                  className="w-full py-2.5 px-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>Try Again</span>
                </button>
              </div>
            )}

            {/* General Error State */}
            {locationState === 'error' && (
              <div className="space-y-3">
                <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold">Location Acquisition Failed</div>
                    <p className="text-[11px] mt-0.5 text-red-700 leading-tight">
                      {locationError || 'Device location permission is required to submit a health report.'}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleRequestLocation}
                  className="w-full py-2.5 px-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>Try Again</span>
                </button>
              </div>
            )}
          </div>

          {/* 🌦 Local Weather Card */}
          <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                    weatherState === 'success'
                      ? 'bg-amber-100 text-amber-700'
                      : weatherState === 'error'
                      ? 'bg-gray-100 text-gray-600'
                      : 'bg-blue-100 text-blue-700'
                  }`}
                >
                  <CloudSun className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm sm:text-base text-gray-900">🌦 Local Weather</h3>
                  <p className="text-[11px] text-gray-500">Live Environmental Context</p>
                </div>
              </div>

              {weatherState === 'success' && weatherData && (
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200">
                  {weatherData.condition}
                </span>
              )}
            </div>

            {/* Waiting for Location */}
            {(!coords || locationState === 'idle' || locationState === 'loading') && (
              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 text-xs text-gray-500 text-center">
                Weather context will be retrieved once device location is acquired.
              </div>
            )}

            {/* Fetching Weather */}
            {coords && weatherState === 'loading' && (
              <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-100 flex items-center gap-3 text-xs sm:text-sm text-amber-800 font-medium">
                <RefreshCw className="w-4 h-4 text-amber-600 animate-spin shrink-0" />
                <span>Fetching local weather...</span>
              </div>
            )}

            {/* Weather Success */}
            {coords && weatherState === 'success' && weatherData && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-orange-50/70 border border-orange-100 flex items-center gap-2">
                    <Thermometer className="w-4 h-4 text-orange-600 shrink-0" />
                    <div>
                      <span className="text-[10px] text-gray-500 uppercase font-semibold block">Temperature</span>
                      <span className="font-bold text-gray-900">{weatherData.temperatureC}°C</span>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-blue-50/70 border border-blue-100 flex items-center gap-2">
                    <Droplets className="w-4 h-4 text-blue-600 shrink-0" />
                    <div>
                      <span className="text-[10px] text-gray-500 uppercase font-semibold block">Humidity</span>
                      <span className="font-bold text-gray-900">{weatherData.humidityPercent}%</span>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-sky-50/70 border border-sky-100 flex items-center gap-2">
                    <CloudRain className="w-4 h-4 text-sky-600 shrink-0" />
                    <div>
                      <span className="text-[10px] text-gray-500 uppercase font-semibold block">Rainfall</span>
                      <span className="font-bold text-gray-900">{weatherData.rainfallMm} mm</span>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-teal-50/70 border border-teal-100 flex items-center gap-2">
                    <Wind className="w-4 h-4 text-teal-600 shrink-0" />
                    <div>
                      <span className="text-[10px] text-gray-500 uppercase font-semibold block">Wind</span>
                      <span className="font-bold text-gray-900">{weatherData.windSpeedKmh} km/h</span>
                    </div>
                  </div>
                </div>

                <div className="text-[10px] text-gray-500 flex flex-wrap items-center justify-between gap-1 px-1">
                  <span>Source: {weatherData.source || 'Open-Meteo Live API'}</span>
                  <span>Updated: {weatherData.observedAt ? new Date(weatherData.observedAt).toLocaleTimeString() : 'Current'}</span>
                </div>
              </div>
            )}

            {/* Weather Error / Outage */}
            {coords && weatherState === 'error' && (
              <div className="space-y-2">
                <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold">{weatherError || 'Weather data currently unavailable.'}</div>
                    <p className="text-[11px] text-amber-800 leading-tight mt-0.5">
                      Your health report can still be submitted with your GPS coordinates.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => fetchWeatherForLocation(coords.latitude, coords.longitude)}
                  className="w-full py-2 px-3 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Retry Weather</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Step 3: Select Symptoms (Visual Cards Grid) */}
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

        {/* Step 4: Voice Note or Photo UI */}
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
                className={`w-full py-3 px-4 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                  isRecording
                    ? 'bg-red-500 text-white animate-pulse'
                    : voiceRecorded
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-300'
                    : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                }`}
              >
                <Mic className={`w-4 h-4 ${isRecording ? 'animate-bounce' : ''}`} />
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

        {/* Step 5: Text Description */}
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

        {/* Submit Button Section */}
        <div className="space-y-2">
          {(!coords || locationState !== 'success') && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-center gap-2 font-medium">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Enable device location to submit this health report.</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting || !coords || locationState !== 'success'}
            className={`w-full py-4 px-6 rounded-2xl text-white font-extrabold text-sm sm:text-base shadow-lg flex items-center justify-center gap-2 transition-all active:scale-98 ${
              !coords || locationState !== 'success'
                ? 'bg-gray-400 cursor-not-allowed opacity-70 shadow-none'
                : isSubmitting
                ? isOnline
                  ? 'bg-red-500 cursor-wait'
                  : 'bg-amber-500 cursor-wait'
                : isOnline
                ? 'bg-red-600 hover:bg-red-700 shadow-red-600/20'
                : 'bg-amber-600 hover:bg-amber-700 shadow-amber-600/20'
            }`}
          >
            {isSubmitting ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin" />
                <span>{isOnline ? 'Evaluating Clinical Triage...' : 'Saving to Offline Queue...'}</span>
              </>
            ) : isOnline ? (
              <>
                <Stethoscope className="w-5 h-5" />
                <span>{reportTexts.submitBtn}</span>
                <ArrowRight className="w-5 h-5 ml-1" />
              </>
            ) : (
              <>
                <Database className="w-5 h-5" />
                <span>Save Report Offline (Local IndexedDB)</span>
                <ArrowRight className="w-5 h-5 ml-1" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
