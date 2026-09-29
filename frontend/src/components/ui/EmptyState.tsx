import React from 'react';
import { Inbox } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ title, description, action, icon }) => (
  <div className="py-12 px-4 text-center rounded-3xl border border-dashed border-gray-200 dark:border-[#24352e] bg-gray-50/50 dark:bg-[#16201d]/40 space-y-3">
    <div className="w-12 h-12 mx-auto rounded-2xl bg-gray-100 dark:bg-[#1a2622] text-gray-400 dark:text-gray-500 flex items-center justify-center">
      {icon || <Inbox className="w-6 h-6" />}
    </div>
    <div className="space-y-1 max-w-sm mx-auto">
      <h3 className="text-sm font-bold text-gray-900 dark:text-white">{title}</h3>
      {description && <p className="text-xs text-gray-500 dark:text-gray-400">{description}</p>}
    </div>
    {action && <div className="pt-2">{action}</div>}
  </div>
);
