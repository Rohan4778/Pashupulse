import React from 'react';

interface DataTableProps<T> {
  columns: { header: string; accessor: (item: T) => React.ReactNode }[];
  data: T[];
  emptyMessage?: string;
}

export function DataTable<T>({ columns, data, emptyMessage = 'No records found.' }: DataTableProps<T>) {
  if (data.length === 0) {
    return <div className="py-8 text-center text-xs text-gray-400 dark:text-gray-500">{emptyMessage}</div>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs text-gray-700 dark:text-gray-300">
        <thead className="bg-gray-50 dark:bg-[#1a2622] text-gray-500 dark:text-gray-400 font-bold border-b border-gray-200 dark:border-[#24352e]">
          <tr>
            {columns.map((c, i) => (
              <th key={i} className="py-2.5 px-3">{c.header}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 dark:divide-[#24352e]">
          {data.map((item, rowIdx) => (
            <tr key={rowIdx} className="hover:bg-gray-50/50 dark:hover:bg-[#1a2622]/40">
              {columns.map((c, colIdx) => (
                <td key={colIdx} className="py-2.5 px-3">{c.accessor(item)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
