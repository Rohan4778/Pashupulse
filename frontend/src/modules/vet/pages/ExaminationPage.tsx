import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Stethoscope, CheckCircle2, Thermometer, Weight, Activity, Eye, FileText, Calendar } from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useAuth } from '../../../auth/hooks/useAuth';
import { useVetStore } from '../store/useVetStore';
import { Button } from '../../../components/common/Button';

export const ExaminationPage: React.FC = () => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const { cases, examinations, addExamination, fetchVetData } = useVetStore();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    fetchVetData();
  }, [fetchVetData]);

  const exTexts = t.vetModule.examination;
  const initialCaseId = searchParams.get('caseId') || (cases[0]?.id ?? '');

  const [selectedCaseId, setSelectedCaseId] = useState<string>(initialCaseId);

  useEffect(() => {
    if (!selectedCaseId && cases.length > 0) {
      setSelectedCaseId(searchParams.get('caseId') || cases[0].id);
    }
  }, [cases, searchParams, selectedCaseId]);

  const [temperature, setTemperature] = useState('102.4 °F');
  const [weight, setWeight] = useState('380 kg');
  const [respiratory, setRespiratory] = useState('Normal rhythmic (22/min)');
  const [mucousMembrane, setMucousMembrane] = useState('Pink & Moist (CRT < 2s)');
  const [rumenMotility, setRumenMotility] = useState('2 contractions / 2 min');
  const [physicalObs, setPhysicalObs] = useState('');
  const [clinicalDiagnosis, setClinicalDiagnosis] = useState('');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const caseObj = cases.find((c) => c.id === selectedCaseId);
    if (!caseObj) return;

    try {
      await addExamination({
        caseId: caseObj.id,
        animalId: caseObj.animalId,
        animalName: `${caseObj.animalName} (${caseObj.breed} ${caseObj.animalType})`,
        temperature: temperature.trim() || '101.5 °F',
        weight: weight.trim() || '350 kg',
        respiratoryCondition: respiratory.trim() || 'Normal',
        mucousMembrane: mucousMembrane.trim() || 'Pink & Moist',
        rumenMotility: rumenMotility.trim() || '2 / 2 min',
        physicalObservations: physicalObs.trim() || 'General body condition normal. Lesions examined.',
        clinicalDiagnosis: clinicalDiagnosis.trim() || 'Provisional field check complete.',
        vetName: user?.name || 'Dr. Sunita Deshmukh',
      });

      setSuccessMsg(exTexts.successMsg);
      setPhysicalObs('');
      setClinicalDiagnosis('');
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err) {
      console.error('Failed to submit examination:', err);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
          {exTexts.title}
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-0.5">{exTexts.subtitle}</p>
      </div>

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm font-bold flex items-center gap-2.5 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Main Examination Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-6 sm:p-8 space-y-6">
          {/* Patient Selector */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
              {exTexts.selectCase} <span className="text-red-500">*</span>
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

          {/* Vitals Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Rectal Temperature */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700 flex items-center gap-1.5">
                <Thermometer className="w-3.5 h-3.5 text-red-500" />
                <span>{exTexts.temperature}</span>
              </label>
              <input
                type="text"
                value={temperature}
                onChange={(e) => setTemperature(e.target.value)}
                placeholder={exTexts.temperaturePlaceholder}
                className="block w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-teal focus:bg-white focus:outline-none font-semibold"
              />
            </div>

            {/* Weight */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700 flex items-center gap-1.5">
                <Weight className="w-3.5 h-3.5 text-brand-medium" />
                <span>{exTexts.weight}</span>
              </label>
              <input
                type="text"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                placeholder={exTexts.weightPlaceholder}
                className="block w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-teal focus:bg-white focus:outline-none font-semibold"
              />
            </div>

            {/* Rumen Motility */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-teal-600" />
                <span>{exTexts.rumenMotility}</span>
              </label>
              <input
                type="text"
                value={rumenMotility}
                onChange={(e) => setRumenMotility(e.target.value)}
                placeholder="e.g. 2 per 2 min"
                className="block w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-teal focus:bg-white focus:outline-none font-semibold"
              />
            </div>

            {/* Respiratory Condition */}
            <div className="space-y-1.5 sm:col-span-2 lg:col-span-1">
              <label className="block text-xs font-bold text-gray-700 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-blue-500" />
                <span>{exTexts.respiratory}</span>
              </label>
              <input
                type="text"
                value={respiratory}
                onChange={(e) => setRespiratory(e.target.value)}
                placeholder="e.g. Normal rhythmic (20/min)"
                className="block w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-teal focus:bg-white focus:outline-none font-semibold"
              />
            </div>

            {/* Mucous Membrane */}
            <div className="space-y-1.5 sm:col-span-2">
              <label className="block text-xs font-bold text-gray-700 flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-pink-500" />
                <span>{exTexts.mucousMembrane}</span>
              </label>
              <input
                type="text"
                value={mucousMembrane}
                onChange={(e) => setMucousMembrane(e.target.value)}
                placeholder="e.g. Rose pink, moist, capillary refill < 2s"
                className="block w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-teal focus:bg-white focus:outline-none font-semibold"
              />
            </div>
          </div>

          {/* Physical Observations */}
          <div className="space-y-1.5 pt-2">
            <label className="block text-xs font-bold text-gray-700">
              {exTexts.physicalObs}
            </label>
            <textarea
              rows={3}
              value={physicalObs}
              onChange={(e) => setPhysicalObs(e.target.value)}
              placeholder={exTexts.physicalObsPlaceholder}
              className="block w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-teal focus:bg-white focus:outline-none"
            />
          </div>

          {/* Clinical Assessment / Diagnosis */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-gray-700">
              {exTexts.clinicalDiagnosis} <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={clinicalDiagnosis}
              onChange={(e) => setClinicalDiagnosis(e.target.value)}
              placeholder={exTexts.clinicalDiagnosisPlaceholder}
              className="block w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-teal focus:bg-white focus:outline-none font-semibold"
            />
          </div>

          {/* Submit */}
          <div className="pt-3 border-t border-gray-100 flex justify-end">
            <Button
              type="submit"
              variant="primary"
              size="md"
              icon={<Stethoscope className="w-4 h-4" />}
            >
              {exTexts.saveExamBtn}
            </Button>
          </div>
        </div>
      </form>

      {/* Recent Examinations Log Table */}
      <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-6 space-y-4">
        <h3 className="font-extrabold text-base text-gray-900 flex items-center gap-2">
          <FileText className="w-4 h-4 text-brand-medium" />
          <span>{exTexts.recentExamsTitle}</span>
        </h3>

        <div className="space-y-3">
          {examinations.map((exam) => (
            <div
              key={exam.id}
              className="p-4 rounded-2xl bg-gray-50 border border-gray-200 space-y-2 text-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200/60 pb-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-gray-800">#{exam.id}</span>
                  <span className="font-bold text-gray-900 text-sm">{exam.animalName}</span>
                  <span className="font-mono text-gray-500">({exam.caseId})</span>
                </div>
                <div className="flex items-center gap-1 text-gray-400 font-medium">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{exam.date}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-gray-700">
                <div>Temp: <strong>{exam.temperature}</strong></div>
                <div>Weight: <strong>{exam.weight}</strong></div>
                <div>Resp: <strong>{exam.respiratoryCondition}</strong></div>
                <div>Mucosa: <strong>{exam.mucousMembrane}</strong></div>
              </div>

              <div className="text-gray-800 bg-white p-2.5 rounded-xl border border-gray-100 font-medium">
                <strong>Diagnosis:</strong> {exam.clinicalDiagnosis}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

