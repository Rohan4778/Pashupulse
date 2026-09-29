import React from 'react';
import { Outlet } from 'react-router-dom';

export const AppShell: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0c1311] text-gray-900 dark:text-[#f4f7f5] transition-colors">
      <Outlet />
    </div>
  );
};
