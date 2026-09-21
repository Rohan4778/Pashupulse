import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { VaccinationProgressData } from '../types/officer.types';

interface VaccinationProgressChartProps {
  data: VaccinationProgressData[];
}

export const VaccinationProgressChart: React.FC<VaccinationProgressChartProps> = ({ data }) => {
  return (
    <div className="w-full h-80 sm:h-96">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis
            dataKey="district"
            stroke="#94a3b8"
            fontSize={10}
            tickLine={false}
            interval={0}
            angle={-45}
            textAnchor="end"
            height={70}
          />
          <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} tickFormatter={(val) => `${val / 1000}k`} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#0f172a',
              borderRadius: '16px',
              border: 'none',
              color: '#ffffff',
              fontSize: '12px',
              boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.3)',
            }}
            formatter={(value: any, name: any) => [
              `${Number(value).toLocaleString()} animals`,
              String(name || ''),
            ]}
          />
          <Legend
            wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }}
            iconType="circle"
          />
          <Bar
            dataKey="target"
            name="District Target"
            fill="#cbd5e1"
            radius={[6, 6, 0, 0]}
          />
          <Bar
            dataKey="achieved"
            name="Inoculation Achieved"
            fill="#0d9488"
            radius={[6, 6, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

