import React, { useEffect, useState } from 'react';
import { appointmentApi } from '../../api/services';
import { Table } from '../../components/Table';
import { Pagination } from '../../components/Pagination';
import { Breadcrumb } from '../../components/Breadcrumb';
import { Badge } from '../../components/Badge';

const STATUS_BADGE: Record<string, 'default' | 'primary' | 'success' | 'warning' | 'error'> = {
  scheduled: 'primary',
  completed: 'success',
  cancelled: 'error',
  pending: 'warning',
};

export const PatientAppointments: React.FC = () => {
  const [data, setData] = useState<any>({ items: [], total: 0, page: 1, limit: 10 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    appointmentApi.list({ page: data.page, limit: data.limit })
      .then((res: any) => setData(res.data.data))
      .finally(() => setLoading(false));
  }, [data.page, data.limit]);

  const handlePageChange = (page: number) => setData((d: any) => ({ ...d, page }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-primaryText">My Appointments</h1>
          <p className="text-secondaryText">View your appointment history</p>
        </div>
        <Breadcrumb items={[{ label: 'Patient' }, { label: 'Appointments' }]} />
      </div>

      <Table
        loading={loading}
        columns={[
          { key: 'doctorId', header: 'Doctor', render: (item: any) => item.doctorId?.doctorId || item.doctorId || '—' },
          { key: 'appointmentDate', header: 'Date', render: (item: any) => new Date(item.appointmentDate).toLocaleDateString() },
          { key: 'startTime', header: 'Time' },
          { key: 'status', header: 'Status', render: (item: any) => <Badge variant={STATUS_BADGE[item.status] || 'default'}>{item.status}</Badge> },
          { key: 'reason', header: 'Reason' },
        ]}
        data={data.items}
        emptyMessage="No appointments found"
      />

      <Pagination page={data.page} totalPages={Math.ceil(data.total / data.limit)} total={data.total} onPageChange={handlePageChange} />
    </div>
  );
};

export default PatientAppointments;
