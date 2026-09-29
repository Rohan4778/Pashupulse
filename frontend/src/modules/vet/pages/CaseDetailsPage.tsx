import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Phone,
  MapPin,
  Stethoscope,
  Pill,
  FlaskConical,
  AlertTriangle,
  CheckCircle2,
  User,
} from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useVetStore } from '../store/useVetStore';
import { CaseStatusBadge } from '../components/CaseStatusBadge';
import { AISuggestionPanel } from '../components/AISuggestionPanel';

export const CaseDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { t, language } = useLanguage();
  const { cases, updateCaseStatus, fetchVetData } = useVetStore();

  useEffect(() => {
    fetchVetData();
  }, [fetchVetData]);

  const cd = t.vetModule.caseDetails;
  const symptomDict = t.farmerModule.report.symptoms;

  const currentCase = cases.find((c) => c.id === id) || cases[0];
  const [statusUpdatedMsg, setStatusUpdatedMsg] = useState<string | null>(null);

  if (!currentCase) {
    return (
      <div className="p-8 bg-white rounded-3xl text-center space-y-4">
        <p className="text-gray-500">Case file not found.</p>
        <Link to="/vet/cases" className="text-sm font-bold text-brand-teal">
          ← Back to Case Queue
        </Link>
      </div>
    );
  }

  const handleStatusChange = async (newStatus: 'under_review' | 'resolved') => {
    try {
      await updateCaseStatus(currentCase.id, newStatus);
      setStatusUpdatedMsg(`Case status updated to "${newStatus.replace('_', ' ')}"`);
      setTimeout(() => setStatusUpdatedMsg(null), 2500);
    } catch (err) {
      console.error('Failed to update case status:', err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Navigation & Status Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            to="/vet/cases"
            className="p-2 rounded-2xl bg-white border border-gray-200 text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-colors shadow-2xs"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm font-bold text-gray-500">
                #{currentCase.id}
              </span>
              <CaseStatusBadge status={currentCase.status} size="sm" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
              {currentCase.animalName}
            </h1>
          </div>
        </div>

        {/* Quick Clinical Shortcuts */}
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to={`/vet/examination?caseId=${currentCase.id}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-900 font-bold text-xs border border-blue-200 shadow-2xs transition-colors"
          >
            <Stethoscope className="w-3.5 h-3.5" />
            <span>{cd.logExamBtn}</span>
          </Link>

          <Link
            to={`/vet/treatment?caseId=${currentCase.id}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-900 font-bold text-xs border border-purple-200 shadow-2xs transition-colors"
          >
            <Pill className="w-3.5 h-3.5" />
            <span>{cd.prescribeTxBtn}</span>
          </Link>

          <Link
            to={`/vet/samples?caseId=${currentCase.id}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-900 font-bold text-xs border border-teal-200 shadow-2xs transition-colors"
          >
            <FlaskConical className="w-3.5 h-3.5" />
            <span>{cd.collectSampleBtn}</span>
          </Link>
        </div>
      </div>

      {statusUpdatedMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm font-bold flex items-center gap-2.5 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{statusUpdatedMsg}</span>
        </div>
      )}

      {/* Main Two-Column Grid: Case Info (Left) + AI Support & Actions (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Patient & Case Info (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Patient & Farmer Card */}
          <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-6 space-y-5">
            {/* Animal Info */}
            <div className="space-y-3">
              <h3 className="font-bold text-sm text-gray-500 uppercase tracking-wider">
                {cd.animalInfoTitle}
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-gray-50 p-4 rounded-2xl border border-gray-100">
                <div>
                  <span className="text-gray-400 block text-[10px] uppercase font-bold">
                    {language === 'mr' ? 'प्रजाती' : language === 'hi' ? 'प्रजाति' : 'Species'}
                  </span>
                  <span className="font-bold text-gray-900 text-sm capitalize">
                    {currentCase.animalType}
                  </span>
                </div>
                <div>
                  <span className="text-gray-400 block text-[10px] uppercase font-bold">
                    {language === 'mr' ? 'जात / वाण' : language === 'hi' ? 'नस्ल' : 'Breed'}
                  </span>
                  <span className="font-bold text-gray-900 text-sm">
                    {currentCase.breed}
                  </span>
                </div>
                <div>
                  <span className="text-gray-400 block text-[10px] uppercase font-bold">
                    {language === 'mr' ? 'वय' : language === 'hi' ? 'आयु' : 'Age'}
                  </span>
                  <span className="font-bold text-gray-900 text-sm">
                    {currentCase.age}
                  </span>
                </div>
                <div>
                  <span className="text-gray-400 block text-[10px] uppercase font-bold">
                    {language === 'mr' ? 'इअर टॅग आयडी' : language === 'hi' ? 'ईयर टैग आईडी' : 'Ear Tag ID'}
                  </span>
                  <span className="font-mono font-bold text-gray-900 text-sm">
                    {currentCase.tagId || '—'}
                  </span>
                </div>
              </div>
            </div>

            {/* Farmer Info */}
            <div className="space-y-3 pt-3 border-t border-gray-100">
              <h3 className="font-bold text-sm text-gray-500 uppercase tracking-wider">
                {cd.farmerInfoTitle}
              </h3>
              <div className="p-4 rounded-2xl bg-teal-50/50 border border-teal-100 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-sm text-gray-900 flex items-center gap-1.5">
                    <User className="w-4 h-4 text-teal-700" />
                    <span>{currentCase.farmerName}</span>
                  </span>
                  <a
                    href={`tel:${currentCase.farmerMobile}`}
                    className="inline-flex items-center gap-1 px-3 py-1 bg-white rounded-xl text-teal-900 border border-teal-300 font-bold shadow-2xs hover:bg-teal-50"
                  >
                    <Phone className="w-3.5 h-3.5 text-teal-700" />
                    <span>{currentCase.farmerMobile}</span>
                  </a>
                </div>

                <div className="flex items-center gap-1 text-gray-600 font-medium">
                  <MapPin className="w-3.5 h-3.5 text-gray-400" />
                  <span>{currentCase.village}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Reported Symptoms & Description */}
          <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="font-extrabold text-base text-gray-900">
                {cd.caseInfoTitle}
              </h3>
              <span className="text-xs text-gray-400 font-medium flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                <span>{currentCase.reportDate}</span>
              </span>
            </div>

            {/* Symptoms Tags */}
            <div className="space-y-1.5">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block">
                {language === 'mr' ? 'नोंदवलेली लक्षणे' : language === 'hi' ? 'देखे गए लक्षण' : 'Observed Symptoms'}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {currentCase.symptoms.map((sKey, i) => {
                  const label = (symptomDict as Record<string, string>)[sKey] || sKey;
                  return (
                    <span
                      key={i}
                      className="px-3 py-1 rounded-xl bg-red-50 text-red-800 text-xs font-bold border border-red-200"
                    >
                      {label}
                    </span>
                  );
                })}
              </div>
            </div>

            {/* Farmer Description */}
            <div className="space-y-1.5 pt-2">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block">
                {language === 'mr' ? 'पशुपालकाची नोंद / तक्रार' : language === 'hi' ? 'किसान की केस टिप्पणी' : 'Farmer Case Notes'}
              </span>
              <p className="text-xs sm:text-sm text-gray-800 bg-gray-50 p-4 rounded-2xl border border-gray-100 leading-relaxed italic">
                "{currentCase.description}"
              </p>
            </div>

            {/* Photo Gallery if present */}
            {currentCase.photoUrls && currentCase.photoUrls.length > 0 && (
              <div className="space-y-2 pt-2">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block">
                  {language === 'mr' ? 'जखमेचे / क्लिनिकल छायाचित्रे' : language === 'hi' ? 'घाव / नैदानिक तस्वीरें' : 'Lesion / Clinical Photos'}
                </span>
                <div className="flex items-center gap-3">
                  {currentCase.photoUrls.map((url, idx) => (
                    <img
                      key={idx}
                      src={url}
                      alt={`Case lesion ${idx + 1}`}
                      className="w-28 h-28 sm:w-36 sm:h-36 rounded-2xl object-cover border-2 border-gray-200 shadow-2xs"
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: AI Suggestions (Demo) & Clinical Actions (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* AI Decision Support Panel */}
          <AISuggestionPanel suggestion={currentCase.aiSuggestion} caseId={currentCase.id} />

          {/* Clinical Management Actions Card */}
          <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-6 space-y-4">
            <h3 className="font-extrabold text-base text-gray-900">
              {cd.actionsTitle}
            </h3>

            <div className="space-y-2.5">
              {currentCase.status === 'pending' && (
                <button
                  type="button"
                  onClick={() => handleStatusChange('under_review')}
                  className="w-full py-3 px-4 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition-all"
                >
                  <Stethoscope className="w-4 h-4" />
                  <span>{cd.acceptCaseBtn}</span>
                </button>
              )}

              {currentCase.status !== 'resolved' && (
                <button
                  type="button"
                  onClick={() => handleStatusChange('resolved')}
                  className="w-full py-3 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition-all"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{cd.resolveCaseBtn}</span>
                </button>
              )}

              <Link
                to={`/vet/escalation?caseId=${currentCase.id}`}
                className="w-full py-3 px-4 rounded-2xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all block text-center"
              >
                <AlertTriangle className="w-4 h-4" />
                <span>{cd.escalateCaseBtn}</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

