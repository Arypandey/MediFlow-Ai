import React, { useEffect, useState } from 'react';
import { labReportApi } from '../../api/services';
import { Table } from '../../components/Table';
import { Pagination } from '../../components/Pagination';
import { Breadcrumb } from '../../components/Breadcrumb';
import { Badge } from '../../components/Badge';

const STATUS_BADGE: Record<string, 'default' | 'primary' | 'success' | 'warning' | 'error'> = {
  pending: 'warning',
  completed: 'success',
  cancelled: 'error',
};

export const PatientLabReports: React.FC = () => {
  const [data, setData] = useState<any>({ items: [], total: 0, page: 1, limit: 10 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    labReportApi.list({ page: data.page, limit: data.limit })
      .then((res: any) => setData(res.data.data))
      .finally(() => setLoading(false));
  }, [data.page, data.limit]);

  const handlePageChange = (page: number) => setData((d: any) => ({ ...d, page }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-primaryText">Lab Reports</h1>
          <p className="text-secondaryText">View your lab test reports</p>
        </div>
        <Breadcrumb items={[{ label: 'Patient' }, { label: 'Lab Reports' }]} />
      </div>

      <Table
        loading={loading}
        columns={[
          { key: 'testName', header: 'Test Name' },
          { key: 'doctorId', header: 'Doctor', render: (item: any) => item.doctorId?.doctorId || item.doctorId || '—' },
          { key: 'status', header: 'Status', render: (item: any) => <Badge variant={STATUS_BADGE[item.status] || 'default'}>{item.status}</Badge> },
          { key: 'result', header: 'Result' },
          { key: 'notes', header: 'Notes', render: (item: any) => item.notes || '—' },
          { key: 'generatedAt', header: 'Generated', render: (item: any) => item.generatedAt ? new Date(item.generatedAt).toLocaleDateString() : '—' },
          { key: 'reportUrl', header: 'Report', render: (item: any) => item.reportUrl ? (
            <a href={item.reportUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline text-sm">Download</a>
          ) : (
            <span className="text-gray-400 text-sm">—</span>
          ) },
        ]}
        data={data.items}
        emptyMessage="No lab reports found"
      />

      <Pagination page={data.page} totalPages={Math.ceil(data.total / data.limit)} total={data.total} onPageChange={handlePageChange} />
    </div>
  );
};

export default PatientLabReports;
