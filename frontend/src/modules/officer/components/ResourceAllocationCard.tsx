import React from 'react';
import { Syringe, UserCheck, Stethoscope, Truck, Building, ArrowRightLeft } from 'lucide-react';
import { DistrictResourceAllocation } from '../types/officer.types';
import { useLanguage } from '../../../i18n/LanguageContext';

interface ResourceAllocationCardProps {
  allocation: DistrictResourceAllocation;
  onOpenModal: (allocation: DistrictResourceAllocation) => void;
}

export const ResourceAllocationCard: React.FC<ResourceAllocationCardProps> = ({
  allocation,
  onOpenModal,
}) => {
  const { t } = useLanguage();
  const res = t.officerModule.resources;

  const statusBadge = (status: 'Adequate' | 'Deficit' | 'Surplus') => {
    switch (status) {
      case 'Deficit':
        return 'bg-red-100 text-red-800 border-red-300';
      case 'Surplus':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'Adequate':
        return 'bg-emerald-100 text-emerald-800 border-emerald-300';
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-5 sm:p-6 space-y-4 hover:border-brand-teal/40 transition-all">
      {/* Top Header */}
      <div className="flex items-center justify-between border-b border-gray-100 pb-3.5">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-teal-50 text-teal-800 flex items-center justify-center font-bold text-sm border border-teal-200">
            {allocation.district.substring(0, 2).toUpperCase()}
          </div>
          <div>
            <h3 className="font-extrabold text-base text-gray-900">
              {allocation.district} Division
            </h3>
            <span className="text-xs text-gray-500 font-medium">
              Regional Veterinary Logistics Depot
            </span>
          </div>
        </div>

        <span
          className={`px-3 py-1 rounded-full text-xs font-extrabold border ${statusBadge(
            allocation.status
          )}`}
        >
          {allocation.status} Stock
        </span>
      </div>

      {/* Resource Inventory Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
        {/* Vets */}
        <div className="p-3 rounded-2xl bg-gray-50 border border-gray-100 space-y-1">
          <div className="flex items-center gap-1.5 text-gray-500">
            <UserCheck className="w-3.5 h-3.5 text-teal-600" />
            <span className="text-[10px] font-bold uppercase">{res.availableVets}</span>
          </div>
          <div className="text-base font-extrabold text-gray-900">
            {allocation.assignedVets}{' '}
            <span className="text-xs text-gray-400 font-normal">/ {allocation.requiredVets} req</span>
          </div>
        </div>

        {/* Vaccines */}
        <div className="p-3 rounded-2xl bg-gray-50 border border-gray-100 space-y-1">
          <div className="flex items-center gap-1.5 text-gray-500">
            <Syringe className="w-3.5 h-3.5 text-purple-600" />
            <span className="text-[10px] font-bold uppercase">{res.availableVaccines}</span>
          </div>
          <div className="text-base font-extrabold text-gray-900">
            {allocation.vaccineStockVials.toLocaleString()}
          </div>
        </div>

        {/* Test Kits */}
        <div className="p-3 rounded-2xl bg-gray-50 border border-gray-100 space-y-1">
          <div className="flex items-center gap-1.5 text-gray-500">
            <Stethoscope className="w-3.5 h-3.5 text-blue-600" />
            <span className="text-[10px] font-bold uppercase">{res.rapidKits}</span>
          </div>
          <div className="text-base font-extrabold text-gray-900">
            {allocation.rapidTestKits.toLocaleString()}
          </div>
        </div>

        {/* Mobile Units */}
        <div className="p-3 rounded-2xl bg-gray-50 border border-gray-100 space-y-1">
          <div className="flex items-center gap-1.5 text-gray-500">
            <Truck className="w-3.5 h-3.5 text-amber-600" />
            <span className="text-[10px] font-bold uppercase">{res.mobileUnits}</span>
          </div>
          <div className="text-base font-extrabold text-gray-900">
            {allocation.mobileDispensaries} Vans
          </div>
        </div>

        {/* Quarantine Units */}
        <div className="p-3 rounded-2xl bg-gray-50 border border-gray-100 space-y-1 col-span-2">
          <div className="flex items-center gap-1.5 text-gray-500">
            <Building className="w-3.5 h-3.5 text-red-600" />
            <span className="text-[10px] font-bold uppercase">{res.quarantineUnits}</span>
          </div>
          <div className="text-base font-extrabold text-gray-900">
            {allocation.quarantineUnits} Isolation Facilities
          </div>
        </div>
      </div>

      {/* Action Button */}
      <div className="pt-2 border-t border-gray-100">
        <button
          type="button"
          onClick={() => onOpenModal(allocation)}
          className="w-full py-2.5 px-4 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-900 font-bold text-xs flex items-center justify-center gap-2 border border-teal-200 transition-colors"
        >
          <ArrowRightLeft className="w-3.5 h-3.5 text-teal-700" />
          <span>{res.reallocateBtn}</span>
        </button>
      </div>
    </div>
  );
};

