import React from 'react';

interface TimelineItem {
  time: string;
  title: string;
  description?: string;
}

export const Timeline: React.FC<{ items: TimelineItem[] }> = ({ items }) => (
  <div className="space-y-4 relative pl-4 border-l border-gray-200 dark:border-[#24352e]">
    {items.map((item, idx) => (
      <div key={idx} className="relative space-y-1">
        <div className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-emerald-600 dark:bg-emerald-400 ring-4 ring-white dark:ring-[#16201d]" />
        <div className="text-[10px] font-mono text-gray-400 dark:text-gray-500">{item.time}</div>
        <div className="text-xs font-bold text-gray-900 dark:text-white">{item.title}</div>
        {item.description && <p className="text-xs text-gray-500 dark:text-gray-400">{item.description}</p>}
      </div>
    ))}
  </div>
);
