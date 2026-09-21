import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FlaskConical, CheckCircle2, QrCode, Building2, ThermometerSnowflake } from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useAuth } from '../../../auth/hooks/useAuth';
import { useVetStore } from '../store/useVetStore';
import { SampleBarcodeCard } from '../components/SampleBarcodeCard';
import { SampleType } from '../types/vet.types';
import { Button } from '../../../components/common/Button';

export const SampleCollectionPage: React.FC = () => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const { cases, samples, addSample, fetchVetData } = useVetStore();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    fetchVetData();
  }, [fetchVetData]);

  const sTexts = t.vetModule.samples;
  const initialCaseId = searchParams.get('caseId') || (cases[0]?.id ?? '');

  const [selectedCaseId, setSelectedCaseId] = useState<string>(initialCaseId);

  useEffect(() => {
    if (!selectedCaseId && cases.length > 0) {
      setSelectedCaseId(searchParams.get('caseId') || cases[0].id);
    }
  }, [cases, searchParams, selectedCaseId]);

  const [sampleType, setSampleType] = useState<SampleType>('blood');
  const [storageTemp, setStorageTemp] = useState('4°C (Cold Chain Ice Pack)');
  const [destinationLab, setDestinationLab] = useState(
    'Western Regional Disease Diagnostic Lab (WRDDL, Pune)'
  );
  const [notes, setNotes] = useState('');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const sampleTypesList: { id: SampleType; label: string }[] = [
    { id: 'blood', label: sTexts.types.blood },
    { id: 'serum', label: sTexts.types.serum },
    { id: 'nasal_swab', label: sTexts.types.nasal_swab },
    { id: 'oral_swab', label: sTexts.types.oral_swab },
    { id: 'tissue', label: sTexts.types.tissue },
    { id: 'milk', label: sTexts.types.milk },
    { id: 'fecal', label: sTexts.types.fecal },
    { id: 'skin_scraping', label: sTexts.types.skin_scraping },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const caseObj = cases.find((c) => c.id === selectedCaseId);
    if (!caseObj) return;

    try {
      await addSample({
        caseId: caseObj.id,
        animalId: caseObj.animalId,
        animalName: `${caseObj.animalName} (${caseObj.breed})`,
        sampleType,
        collectedBy: user?.name || 'Dr. Sunita Deshmukh',
        storageTemp,
        destinationLab,
        notes: notes.trim() || undefined,
      });

      setSuccessMsg(sTexts.successMsg);
      setNotes('');
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err) {
      console.error('Failed to collect sample:', err);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
          {sTexts.title}
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-0.5">{sTexts.subtitle}</p>
      </div>

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm font-bold flex items-center gap-2.5 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* New Sample Requisition Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-6 sm:p-8 space-y-6">
          {/* Case Selector */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
              {sTexts.selectCase} <span className="text-red-500">*</span>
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

          {/* Sample Type Selection Chips */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
              {sTexts.sampleType} <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {sampleTypesList.map((item) => (
                <button
                  type="button"
                  key={item.id}
                  onClick={() => setSampleType(item.id)}
                  className={`p-3 rounded-2xl border-2 text-left text-xs font-bold transition-all ${
                    sampleType === item.id
                      ? 'border-brand-teal bg-brand-soft/70 text-brand-darkest shadow-xs ring-2 ring-brand-teal/20'
                      : 'border-gray-200 bg-gray-50/60 text-gray-700 hover:border-gray-300'
                  }`}
                >
                  🧪 {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
            {/* Storage Temperature Protocol */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700 flex items-center gap-1.5">
                <ThermometerSnowflake className="w-3.5 h-3.5 text-blue-500" />
                <span>{sTexts.storageTemp}</span>
              </label>
              <select
                value={storageTemp}
                onChange={(e) => setStorageTemp(e.target.value)}
                className="block w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-teal focus:bg-white focus:outline-none font-semibold"
              >
                <option value="4°C (Cold Chain Ice Pack)">4°C (Cold Chain Ice Pack)</option>
                <option value="-20°C (Dry Ice Carrier)">-20°C (Dry Ice Deep Freeze Carrier)</option>
                <option value="Room Temperature / Chemical Fixative">Room Temperature / 10% Formalin</option>
                <option value="Liquid Nitrogen (-196°C)">Liquid Nitrogen Cryo-can</option>
              </select>
            </div>

            {/* Destination Diagnostic Lab */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>{sTexts.destinationLab}</span>
              </label>
              <select
                value={destinationLab}
                onChange={(e) => setDestinationLab(e.target.value)}
                className="block w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-teal focus:bg-white focus:outline-none font-semibold"
              >
                <option value="Western Regional Disease Diagnostic Lab (WRDDL, Pune)">
                  Western Regional Disease Diagnostic Lab (WRDDL, Pune)
                </option>
                <option value="District Veterinary Polyclinic Lab, Satara">
                  District Veterinary Polyclinic Lab, Satara
                </option>
                <option value="ICAR-National Institute on FMD (NIFMD), Bhubaneswar">
                  ICAR-National Institute on FMD (NIFMD), Bhubaneswar
                </option>
                <option value="State Disease Investigation Section (DIS, Aundh)">
                  State Disease Investigation Section (DIS, Aundh)
                </option>
              </select>
            </div>

            {/* Notes & Tests Requisition */}
            <div className="space-y-1.5 sm:col-span-2">
              <label className="block text-xs font-bold text-gray-700">
                {sTexts.notes}
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={sTexts.notesPlaceholder}
                className="block w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-teal focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* Submit Action */}
          <div className="pt-3 border-t border-gray-100 flex justify-end">
            <Button
              type="submit"
              variant="primary"
              size="md"
              icon={<QrCode className="w-4 h-4" />}
            >
              {sTexts.generateLabelBtn}
            </Button>
          </div>
        </div>
      </form>

      {/* Specimen Inventory with Digital Barcodes */}
      <div className="space-y-4">
        <h3 className="font-extrabold text-base sm:text-lg text-gray-900 flex items-center gap-2">
          <FlaskConical className="w-5 h-5 text-brand-medium" />
          <span>{sTexts.collectedSamplesTitle}</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {samples.map((sample) => (
            <SampleBarcodeCard key={sample.id} sample={sample} />
          ))}
        </div>
      </div>
    </div>
  );
};

