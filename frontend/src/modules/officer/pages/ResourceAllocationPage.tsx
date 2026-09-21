import React, { useState } from 'react';
import { Boxes, Syringe, UserCheck, Stethoscope, CheckCircle2, ArrowRightLeft } from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useOfficerStore } from '../store/useOfficerStore';
import { DistrictResourceAllocation } from '../types/officer.types';
import { ResourceAllocationCard } from '../components/ResourceAllocationCard';
import { OfficerKPICard } from '../components/OfficerKPICard';

export const ResourceAllocationPage: React.FC = () => {
  const { t } = useLanguage();
  const { resources, reallocateResource } = useOfficerStore();

  const res = t.officerModule.resources;

  const [activeModalAllocation, setActiveModalAllocation] = useState<DistrictResourceAllocation | null>(null);
  const [newVetsCount, setNewVetsCount] = useState<number>(30);
  const [newVaccinesCount, setNewVaccinesCount] = useState<number>(50000);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const totalVets = resources.reduce((sum, r) => sum + r.assignedVets, 0);
  const totalVaccines = resources.reduce((sum, r) => sum + r.vaccineStockVials, 0);
  const totalKits = resources.reduce((sum, r) => sum + r.rapidTestKits, 0);
  const totalDispensaries = resources.reduce((sum, r) => sum + r.mobileDispensaries, 0);

  const handleOpenModal = (alloc: DistrictResourceAllocation) => {
    setActiveModalAllocation(alloc);
    setNewVetsCount(alloc.assignedVets);
    setNewVaccinesCount(alloc.vaccineStockVials);
  };

  const handleConfirmReallocation = () => {
    if (!activeModalAllocation) return;

    reallocateResource(activeModalAllocation.id, {
      assignedVets: Number(newVetsCount),
      vaccineStockVials: Number(newVaccinesCount),
      status: Number(newVetsCount) >= activeModalAllocation.requiredVets ? 'Adequate' : 'Deficit',
    });

    setSuccessMsg(res.successMsg);
    setActiveModalAllocation(null);
    setTimeout(() => setSuccessMsg(null), 3500);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
          {res.title}
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-0.5">{res.subtitle}</p>
      </div>

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm font-bold flex items-center gap-2.5 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Statewide Inventory Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <OfficerKPICard
          title={res.availableVets}
          value={totalVets}
          icon={UserCheck}
          colorTheme="teal"
          subtitle="Active on Field Duty"
        />
        <OfficerKPICard
          title={res.availableVaccines}
          value={totalVaccines.toLocaleString()}
          icon={Syringe}
          colorTheme="purple"
          subtitle="Cold-chain verified vials"
        />
        <OfficerKPICard
          title={res.rapidKits}
          value={totalKits.toLocaleString()}
          icon={Stethoscope}
          colorTheme="blue"
          subtitle="Antigen diagnostic cassettes"
        />
        <OfficerKPICard
          title={res.mobileUnits}
          value={`${totalDispensaries} Vans`}
          icon={Boxes}
          colorTheme="emerald"
          subtitle="Mobile treatment clinics"
        />
      </div>

      {/* District Resource Cards Grid */}
      <div className="space-y-3">
        <h3 className="font-extrabold text-base sm:text-lg text-gray-900">
          Regional Veterinary Resource Distribution
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {resources.map((item) => (
            <ResourceAllocationCard
              key={item.id}
              allocation={item}
              onOpenModal={handleOpenModal}
            />
          ))}
        </div>
      </div>

      {/* Resource Allocation Protocol Modal */}
      {activeModalAllocation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full space-y-5 shadow-2xl animate-in zoom-in-95">
            <div className="flex items-center gap-2.5 border-b border-gray-100 pb-3.5">
              <div className="w-10 h-10 rounded-2xl bg-teal-50 text-teal-800 flex items-center justify-center">
                <ArrowRightLeft className="w-5 h-5 text-teal-700" />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-gray-900">
                  {res.allocationModalTitle}
                </h3>
                <p className="text-xs text-gray-500">
                  Adjust emergency quota for {activeModalAllocation.district}
                </p>
              </div>
            </div>

            <div className="space-y-4 text-xs">
              {/* Vets slider / input */}
              <div className="space-y-1.5">
                <label className="block font-bold text-gray-700 uppercase tracking-wider">
                  Assigned Veterinarians (Required: {activeModalAllocation.requiredVets})
                </label>
                <input
                  type="number"
                  min="5"
                  max="60"
                  value={newVetsCount}
                  onChange={(e) => setNewVetsCount(Number(e.target.value))}
                  className="block w-full px-4 py-2.5 text-sm font-bold bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-slate-900 focus:bg-white focus:outline-none"
                />
              </div>

              {/* Vaccine Stock */}
              <div className="space-y-1.5">
                <label className="block font-bold text-gray-700 uppercase tracking-wider">
                  Vaccine Vials Stock Allocation
                </label>
                <input
                  type="number"
                  step="5000"
                  min="5000"
                  max="150000"
                  value={newVaccinesCount}
                  onChange={(e) => setNewVaccinesCount(Number(e.target.value))}
                  className="block w-full px-4 py-2.5 text-sm font-mono font-bold bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-slate-900 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-gray-100 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setActiveModalAllocation(null)}
                className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-bold text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmReallocation}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold shadow-sm"
              >
                {res.confirmAllocationBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

