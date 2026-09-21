import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Pill, CheckCircle2, Calendar, FileText } from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useAuth } from '../../../auth/hooks/useAuth';
import { useVetStore } from '../store/useVetStore';
import { Button } from '../../../components/common/Button';

export const TreatmentPage: React.FC = () => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const { cases, treatments, addTreatment, fetchVetData } = useVetStore();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    fetchVetData();
  }, [fetchVetData]);

  const txTexts = t.vetModule.treatment;
  const initialCaseId = searchParams.get('caseId') || (cases[0]?.id ?? '');

  const [selectedCaseId, setSelectedCaseId] = useState<string>(initialCaseId);

  useEffect(() => {
    if (!selectedCaseId && cases.length > 0) {
      setSelectedCaseId(searchParams.get('caseId') || cases[0].id);
    }
  }, [cases, searchParams, selectedCaseId]);

  const [medicineName, setMedicineName] = useState('');
  const [dosage, setDosage] = useState('');
  const [duration, setDuration] = useState('3 Days');
  const [frequency, setFrequency] = useState('Twice Daily (BD)');
  const [instructions, setInstructions] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const caseObj = cases.find((c) => c.id === selectedCaseId);
    if (!caseObj || !medicineName.trim()) return;

    try {
      await addTreatment({
        caseId: caseObj.id,
        animalId: caseObj.animalId,
        animalName: `${caseObj.animalName} (${caseObj.breed})`,
        medicineName: medicineName.trim(),
        dosage: dosage.trim() || 'Standard therapeutic dose',
        duration: duration.trim() || '3 Days',
        frequency: frequency.trim() || 'Twice Daily',
        instructions: instructions.trim() || 'Keep animal in clean dry shelter with abundant clean water.',
        followUpDate: followUpDate.trim() || undefined,
        vetName: user?.name || 'Dr. Sunita Deshmukh',
      });

      setSuccessMsg(txTexts.successMsg);
      setMedicineName('');
      setDosage('');
      setInstructions('');
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err) {
      console.error('Failed to submit treatment:', err);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
          {txTexts.title}
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-0.5">{txTexts.subtitle}</p>
      </div>

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm font-bold flex items-center gap-2.5 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Prescription Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-6 sm:p-8 space-y-6">
          {/* Patient Selector */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
              {txTexts.selectCase} <span className="text-red-500">*</span>
            </label>
            <select
              value={selectedCaseId}
              onChange={(e) => setSelectedCaseId(e.target.value)}
              className="block w-full px-4 py-3 text-sm font-bold text-gray-800 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-brand-teal focus:bg-white focus:outline-none transition-all"
            >
              {cases.map((c) => (
                <option key={c.id} value={c.id}>
                  #{c.id} — {c.animalName} ({c.breed} {c.animalType}) • Farmer: {c.farmerName} ({c.village})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
            {/* Medicine Name */}
            <div className="space-y-1.5 sm:col-span-2">
              <label className="block text-xs font-bold text-gray-700">
                {txTexts.medicineName} <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={medicineName}
                onChange={(e) => setMedicineName(e.target.value)}
                placeholder={txTexts.medicinePlaceholder}
                className="block w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-teal focus:bg-white focus:outline-none font-semibold"
              />
            </div>

            {/* Dosage */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700">
                {txTexts.dosage}
              </label>
              <input
                type="text"
                value={dosage}
                onChange={(e) => setDosage(e.target.value)}
                placeholder={txTexts.dosagePlaceholder}
                className="block w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-teal focus:bg-white focus:outline-none font-semibold"
              />
            </div>

            {/* Duration */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700">
                {txTexts.duration}
              </label>
              <input
                type="text"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder={txTexts.durationPlaceholder}
                className="block w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-teal focus:bg-white focus:outline-none"
              />
            </div>

            {/* Frequency */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700">
                {txTexts.frequency}
              </label>
              <select
                value={frequency}
                onChange={(e) => setFrequency(e.target.value)}
                className="block w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-teal focus:bg-white focus:outline-none font-semibold"
              >
                <option value="Once Daily (OD)">Once Daily (OD)</option>
                <option value="Twice Daily (BD)">Twice Daily (BD)</option>
                <option value="Thrice Daily (TDS)">Thrice Daily (TDS)</option>
                <option value="Single Stat Dose">Single Stat Dose</option>
                <option value="As Needed (SOS)">As Needed (SOS)</option>
              </select>
            </div>

            {/* Follow-up Date */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700">
                {txTexts.followUpDate}
              </label>
              <input
                type="date"
                value={followUpDate}
                onChange={(e) => setFollowUpDate(e.target.value)}
                className="block w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-teal focus:bg-white focus:outline-none"
              />
            </div>

            {/* Special Instructions & Withdrawal Warnings */}
            <div className="space-y-1.5 sm:col-span-2">
              <label className="block text-xs font-bold text-gray-700">
                {txTexts.instructions}
              </label>
              <textarea
                rows={3}
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder={txTexts.instructionsPlaceholder}
                className="block w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-teal focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* Submit */}
          <div className="pt-3 border-t border-gray-100 flex justify-end">
            <Button
              type="submit"
              variant="primary"
              size="md"
              icon={<Pill className="w-4 h-4" />}
            >
              {txTexts.saveTreatmentBtn}
            </Button>
          </div>
        </div>
      </form>

      {/* Previous Prescriptions History */}
      <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-6 space-y-4">
        <h3 className="font-extrabold text-base text-gray-900 flex items-center gap-2">
          <FileText className="w-4 h-4 text-brand-medium" />
          <span>{txTexts.previousRxTitle}</span>
        </h3>

        <div className="space-y-3">
          {treatments.map((tx) => (
            <div
              key={tx.id}
              className="p-4 rounded-2xl bg-gray-50 border border-gray-200 space-y-2 text-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200/60 pb-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-gray-800">#{tx.id}</span>
                  <span className="font-bold text-gray-900 text-sm">{tx.animalName}</span>
                  <span className="font-mono text-gray-500">({tx.caseId})</span>
                </div>
                <div className="flex items-center gap-1 text-gray-400 font-medium">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{tx.date}</span>
                </div>
              </div>

              <div className="p-3 bg-purple-50 rounded-xl border border-purple-200 text-purple-950 font-bold text-sm">
                💊 {tx.medicineName}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-gray-700">
                <div>Dosage: <strong>{tx.dosage}</strong></div>
                <div>Frequency: <strong>{tx.frequency}</strong></div>
                <div>Duration: <strong>{tx.duration}</strong></div>
              </div>

              <div className="text-gray-700 bg-white p-2.5 rounded-xl border border-gray-100">
                <strong>Instructions:</strong> {tx.instructions}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

