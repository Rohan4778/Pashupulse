import React from 'react';
import { Sparkles } from 'lucide-react';

interface AIInsightCardProps {
  title: string;
  rationale: string;
  confidence?: string;
  model?: string;
}

export const AIInsightCard: React.FC<AIInsightCardProps> = ({ title, rationale, confidence, model }) => (
  <div className="p-4 rounded-2xl bg-teal-950/40 border border-teal-500/30 text-white space-y-2">
    <div className="flex items-center justify-between text-xs">
      <div className="flex items-center gap-1.5 font-bold text-teal-300">
        <Sparkles className="w-3.5 h-3.5 text-teal-400" />
        <span>{title}</span>
      </div>
      {model && <span className="text-[10px] font-mono text-teal-400/80">{model}</span>}
    </div>
    <p className="text-xs text-teal-100/90 leading-relaxed">{rationale}</p>
    {confidence && (
      <div className="text-[10px] text-teal-400 font-bold pt-1">Confidence: {confidence}</div>
    )}
  </div>
);
