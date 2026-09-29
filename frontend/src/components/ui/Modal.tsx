import React from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="w-full max-w-lg bg-white dark:bg-[#16201d] rounded-3xl border border-gray-200 dark:border-[#24352e] shadow-2xl p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-gray-100 dark:border-[#24352e] pb-3">
          <h3 className="text-base font-bold text-gray-900 dark:text-white">{title}</h3>
          <button type="button" onClick={onClose} className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-[#1a2622] text-gray-500">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div>{children}</div>
      </div>
    </div>
  );
};
