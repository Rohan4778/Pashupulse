import React from 'react';
import { Loader2 } from 'lucide-react';

export const LoadingState: React.FC<{ message?: string }> = ({ message = 'Loading...' }) => (
  <div className="py-16 text-center space-y-3">
    <Loader2 className="w-8 h-8 mx-auto text-emerald-600 dark:text-emerald-400 animate-spin" />
    <p className="text-xs font-bold text-gray-500 dark:text-gray-400">{message}</p>
  </div>
);
