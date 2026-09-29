import React from 'react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  children?: React.ReactNode;
  badge?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({ title, subtitle, children, badge }) => (
  <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-gray-200/80 dark:border-[#24352e]">
    <div className="space-y-1">
      <div className="flex items-center gap-2.5">
        <h1 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white">{title}</h1>
        {badge}
      </div>
      {subtitle && <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">{subtitle}</p>}
    </div>
    {children && <div className="flex items-center gap-2">{children}</div>}
  </div>
);
