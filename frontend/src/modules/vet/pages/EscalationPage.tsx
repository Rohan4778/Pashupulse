import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  Building2,
  Calendar,
  Clock,
} from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useAuth } from '../../../auth/hooks/useAuth';
import { useVetStore } from '../store/useVetStore';
import { EscalationTarget, EscalationStatus } from '../types/vet.types';

export const EscalationPage: React.FC = () => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const { cases, escalations, addEscalation } = useVetStore();
  const [searchParams] = useSearchParams();

  const escTexts = t.vetModule.escalation;
  const initialCaseId = searchParams.get('caseId') || (cases[0]?.id ?? '');

  const [selectedCaseId, setSelectedCaseId] = useState<string>(initialCaseId);
  const [targetAuthority, setTargetAuthority] = useState<EscalationTarget>('dvo_officer');
  const [priority, setPriority] = useState<'urgent' | 'high' | 'routine'>('urgent');
  const [reason, setReason] = useState('');
  const [clinicalNotes, setClinicalNotes] = useState('');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const targetsList: { id: EscalationTarget; label: string }[] = [
    { id: 'dvo_officer', label: escTexts.targets.dvo_officer },
    { id: 'specialist_pathologist', label: escTexts.targets.specialist_pathologist },
    { id: 'state_epidemiologist', label: escTexts.targets.state_epidemiologist },
    { id: 'central_lab', label: escTexts.targets.central_lab },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const caseObj = cases.find((c) => c.id === selectedCaseId);
    if (!caseObj || !reason.trim()) return;

    addEscalation({
      caseId: caseObj.id,
      animalName: `${caseObj.animalName} (${caseObj.breed} ${caseObj.animalType})`,
      farmerName: caseObj.farmerName,
      village: caseObj.village,
      targetAuthority,
      priority,
      reason: reason.trim(),
      clinicalNotes: clinicalNotes.trim() || 'Urgent outbreak alert submitted for district review.',
      escalatedBy: user?.name || 'Dr. Sunita Deshmukh',
    });

    setSuccessMsg(escTexts.successMsg);
    setReason('');
    setClinicalNotes('');
    setTimeout(() => setSuccessMsg(null), 3500);
  };

  const statusBadge = (status: EscalationStatus) => {
    switch (status) {
      case 'pending':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-300">
            <Clock className="w-3.5 h-3.5" />
            <span>Pending Response</span>
          </span>
        );
      case 'accepted':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-blue-800 border border-blue-300">
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Response Dispatched</span>
          </span>
        );
      case 'resolved':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-300">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Outbreak Controlled</span>
          </span>
        );
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
          {escTexts.title}
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-0.5">{escTexts.subtitle}</p>
      </div>

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm font-bold flex items-center gap-2.5 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Escalation Form Card */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-6 sm:p-8 space-y-6">
          {/* Select Case */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
              {escTexts.selectCase} <span className="text-red-500">*</span>
            </label>
            <select
              value={selectedCaseId}
              onChange={(e) => setSelectedCaseId(e.target.value)}
              className="block w-full px-4 py-3 text-sm font-bold text-gray-800 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-red-500 focus:bg-white focus:outline-none transition-all"
            >
              {cases.map((c) => (
                <option key={c.id} value={c.id}>
                  #{c.id} — {c.animalName} ({c.breed} {c.animalType}) • Farmer: {c.farmerName} ({c.village})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
            {/* Target Authority */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700">
                {escTexts.targetAuthority} <span className="text-red-500">*</span>
              </label>
              <select
                value={targetAuthority}
                onChange={(e) => setTargetAuthority(e.target.value as EscalationTarget)}
                className="block w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:bg-white focus:outline-none font-semibold"
              >
                {targetsList.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Priority Urgency */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700">
                {escTexts.priority}
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['routine', 'high', 'urgent'] as const).map((p) => (
                  <button
                    type="button"
                    key={p}
                    onClick={() => setPriority(p)}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold uppercase transition-all ${
                      priority === p
                        ? p === 'urgent'
                          ? 'bg-red-600 text-white border-red-600 shadow-xs'
                          : p === 'high'
                          ? 'bg-amber-500 text-white border-amber-500 shadow-xs'
                          : 'bg-blue-600 text-white border-blue-600 shadow-xs'
                        : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            {/* Reason for Escalation */}
            <div className="space-y-1.5 sm:col-span-2">
              <label className="block text-xs font-bold text-gray-700">
                {escTexts.reason} <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder={escTexts.reasonPlaceholder}
                className="block w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:bg-white focus:outline-none font-semibold"
              />
            </div>

            {/* Clinical & Epidemiological Brief */}
            <div className="space-y-1.5 sm:col-span-2">
              <label className="block text-xs font-bold text-gray-700">
                {escTexts.clinicalNotes}
              </label>
              <textarea
                rows={3}
                value={clinicalNotes}
                onChange={(e) => setClinicalNotes(e.target.value)}
                placeholder={escTexts.clinicalNotesPlaceholder}
                className="block w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* Submit Action */}
          <div className="pt-3 border-t border-gray-100 flex justify-end">
            <button
              type="submit"
              className="py-3 px-6 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs sm:text-sm shadow-md shadow-red-600/20 flex items-center gap-2 transition-all active:scale-98"
            >
              <AlertTriangle className="w-4 h-4" />
              <span>{escTexts.submitBtn}</span>
            </button>
          </div>
        </div>
      </form>

      {/* Active Escalated Cases Table / Cards */}
      <div className="space-y-4">
        <h3 className="font-extrabold text-base sm:text-lg text-gray-900 flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-red-600" />
          <span>{escTexts.escalatedCasesTitle}</span>
        </h3>

        <div className="space-y-3">
          {escalations.map((esc) => (
            <div
              key={esc.id}
              className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-5 sm:p-6 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-md bg-red-50 text-red-800 border border-red-200">
                    #{esc.id}
                  </span>
                  <span className="font-extrabold text-base text-gray-900">
                    {esc.animalName}
                  </span>
                  <span className="text-xs text-gray-500">
                    (Case: #{esc.caseId})
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-xs text-gray-400 font-medium flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{esc.escalatedDate}</span>
                  </span>
                  {statusBadge(esc.status)}
                </div>
              </div>

              {/* Reason */}
              <div className="text-sm font-bold text-gray-900">
                🚨 {esc.reason}
              </div>

              {/* Target & Location */}
              <div className="flex flex-wrap items-center gap-4 text-xs text-gray-600">
                <span className="flex items-center gap-1 font-semibold text-teal-900 bg-teal-50 px-2.5 py-1 rounded-lg border border-teal-200">
                  <Building2 className="w-3.5 h-3.5 text-teal-700" />
                  <span>{escTexts.targets[esc.targetAuthority] || esc.targetAuthority}</span>
                </span>

                <span>Farmer: <strong>{esc.farmerName}</strong> ({esc.village})</span>
                <span>Escalated by: <strong>{esc.escalatedBy}</strong></span>
              </div>

              {/* Clinical Brief */}
              <p className="text-xs text-gray-700 bg-gray-50 p-3 rounded-2xl border border-gray-100 italic">
                "{esc.clinicalNotes}"
              </p>

              {/* Response if accepted */}
              {esc.responseNotes && (
                <div className="p-3 rounded-2xl bg-blue-50/80 border border-blue-200 text-xs text-blue-950 space-y-0.5 font-medium">
                  <strong className="text-blue-900 font-bold block">Authority Action Response:</strong>
                  <span>{esc.responseNotes}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

