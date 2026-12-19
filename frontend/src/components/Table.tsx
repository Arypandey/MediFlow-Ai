import React, { useState, useCallback } from 'react';

interface Column<T> {
  key: string;
  header: string;
  sortable?: boolean;
  render?: (item: T) => React.ReactNode;
}

interface TableProps<T> {
  columns: Column<T>[];
  data: T[];
  loading?: boolean;
  emptyMessage?: string;
  onSort?: (key: string, direction: 'asc' | 'desc') => void;
  rowActions?: (item: T) => React.ReactNode;
  density?: 'compact' | 'default' | 'spacious';
}

export const Table = <T,>({
  columns,
  data,
  loading = false,
  emptyMessage = 'No data available',
  onSort,
  rowActions,
  density = 'default',
}: TableProps<T>) => {
  const [sort, setSort] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);

  const paddingMap = { compact: 'px-3 py-2', default: 'px-4 py-3', spacious: 'px-4 py-4' };

// Backend populates references as objects (e.g. { patientId: 'P001', userId: { name } }).
// Render a readable display value instead of "[object Object]".
function formatCell(value: any): string {
  if (value == null) return '—';
  if (Array.isArray(value)) return value.join(', ');
  if (typeof value !== 'object') return String(value);

  const displayKeys = ['name', 'patientId', 'doctorId', 'appointmentId', 'userId', 'transactionId'];

  // Prefer a direct string leaf (e.g. { name: 'John' }, { patientId: 'P001' }).
  for (const key of displayKeys) {
    if (typeof value[key] === 'string') return value[key];
  }

  // Recurse one level into nested objects (e.g. a populated appointment whose
  // patientId is itself { patientId: 'P001' }).
  for (const key of Object.keys(value)) {
    const child = value[key];
    if (child && typeof child === 'object' && !Array.isArray(child)) {
      for (const leafKey of displayKeys) {
        if (typeof child[leafKey] === 'string') return child[leafKey];
      }
    }
  }

  return String(value);
}
  const cellPadding = paddingMap[density];

  const handleSort = useCallback(
    (key: string) => {
      if (!onSort) return;
      const next = sort?.key === key && sort.direction === 'asc' ? 'desc' : 'asc';
      setSort({ key, direction: next });
      onSort(key, next);
    },
    [sort, onSort]
  );

  if (loading) {
    return (
      <div data-testid="table-loading" className="card p-6">
        <div className="flex flex-col gap-3">
          <div className="h-4 bg-border rounded w-3/4 animate-pulse mb-2" />
          <div className="h-4 bg-border rounded w-1/2 animate-pulse" />
        </div>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="card p-12 text-center">
        <p className="text-secondaryText">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="card overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-border bg-background">
            {columns.map((col) => (
              <th
                key={col.key}
                onClick={() => col.sortable && handleSort(col.key)}
                className={`px-4 py-3 text-xs font-semibold text-secondaryText uppercase tracking-wider cursor-pointer hover:text-primaryText transition-colors ${cellPadding} ${sort?.key === col.key ? 'text-blue-600' : ''}`}
              >
                {col.header}
                {col.sortable && (
                  <span className="ml-1 text-xs">
                    {sort?.key === col.key ? (sort.direction === 'asc' ? '▲' : '▼') : '↕'}
                  </span>
                )}
              </th>
            ))}
            {rowActions && <th className={`${cellPadding} text-center`} />}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {data.map((item, i) => (
            <tr key={i} className="hover:bg-blue-50/50 transition-colors">
              {columns.map((col) => (
                <td key={col.key} className={`${cellPadding} text-sm text-primaryText`}>
                  {col.render
                    ? col.render(item)
                    : formatCell((item as any)[col.key])}
                </td>
              ))}
              {rowActions && (
                <td key={`actions-${i}`} className={`${cellPadding} text-center`}>
                  {rowActions(item)}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
