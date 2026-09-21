import React, { useState } from 'react';
import { Search, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useOfficerStore } from '../store/useOfficerStore';
import { AuditLogEntry } from '../types/officer.types';

export const AuditCompliancePage: React.FC = () => {
  const { t } = useLanguage();
  const { auditLogs } = useOfficerStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedModule, setSelectedModule] = useState<string>('all');
  const [selectedRole, setSelectedRole] = useState<string>('all');

  const ap = t.officerModule.audit;

  const modulesList = ['all', 'Dashboard', 'Cases', 'Risk Map', 'Advisories', 'Resources', 'Vaccination', 'Auth'];
  const rolesList = ['all', 'Officer', 'Veterinarian', 'Lab Admin', 'System'];

  const filteredLogs = auditLogs.filter((log) => {
    const matchesModule = selectedModule === 'all' || log.module === selectedModule;
    const matchesRole = selectedRole === 'all' || log.role === selectedRole;
    const query = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !query ||
      log.user.toLowerCase().includes(query) ||
      log.action.toLowerCase().includes(query) ||
      log.ipAddress.toLowerCase().includes(query);

    return matchesModule && matchesRole && matchesSearch;
  });

  const statusBadge = (status: AuditLogEntry['status']) => {
    switch (status) {
      case 'Alert':
        return 'bg-red-100 text-red-800 border-red-300';
      case 'Warning':
        return 'bg-amber-100 text-amber-800 border-amber-300';
      case 'Success':
        return 'bg-emerald-100 text-emerald-800 border-emerald-300';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
          {ap.title}
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-0.5">{ap.subtitle}</p>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white rounded-3xl border border-gray-200/90 p-4 sm:p-5 shadow-2xs space-y-3.5">
        {/* Search */}
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search audit trail by user, action or IP address..."
            className="block w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-slate-900 focus:bg-white focus:outline-none transition-all font-medium"
          />
        </div>

        {/* Filter Controls Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block">
              Filter by Module
            </label>
            <select
              value={selectedModule}
              onChange={(e) => setSelectedModule(e.target.value)}
              className="block w-full px-3 py-2 text-xs font-bold text-gray-800 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-slate-900 focus:bg-white focus:outline-none"
            >
              {modulesList.map((m) => (
                <option key={m} value={m}>
                  {m === 'all' ? 'All Modules' : m}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block">
              Filter by Actor Role
            </label>
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="block w-full px-3 py-2 text-xs font-bold text-gray-800 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-slate-900 focus:bg-white focus:outline-none"
            >
              {rolesList.map((r) => (
                <option key={r} value={r}>
                  {r === 'all' ? 'All Roles' : r}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <h3 className="font-extrabold text-base text-gray-900 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-teal-600" />
            <span>Immutable Surveillance Log Trail</span>
          </h3>
          <span className="text-xs font-mono font-bold bg-slate-100 text-slate-700 px-3 py-1 rounded-xl">
            {filteredLogs.length} Records Verified
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-gray-50/80 border-b border-gray-200 text-[11px] uppercase font-bold text-gray-500 tracking-wider">
                <th className="py-3.5 px-6">{ap.columns.user}</th>
                <th className="py-3.5 px-4">{ap.columns.action}</th>
                <th className="py-3.5 px-4">{ap.columns.module}</th>
                <th className="py-3.5 px-4">{ap.columns.timestamp}</th>
                <th className="py-3.5 px-6 text-right">{ap.columns.status}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-medium">
              {filteredLogs.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50/80 transition-colors">
                  <td className="py-3.5 px-6">
                    <div className="font-bold text-gray-900">{item.user}</div>
                    <div className="text-[11px] text-gray-400 font-mono flex items-center gap-1">
                      <span>{item.role}</span>
                      <span>•</span>
                      <span>{item.ipAddress}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-gray-800 font-medium max-w-[320px]">
                    {item.action}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="px-2.5 py-1 rounded-lg bg-gray-100 font-bold text-gray-700 text-[11px]">
                      {item.module}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-gray-500 font-mono text-[11px]">
                    {item.timestamp}
                  </td>
                  <td className="py-3.5 px-6 text-right">
                    <span
                      className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-extrabold border ${statusBadge(
                        item.status
                      )}`}
                    >
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

