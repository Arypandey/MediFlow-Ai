import React, { useEffect, useState } from 'react';
import { doctorApi } from '../../api/services';
import { Table } from '../../components/Table';
import { Pagination } from '../../components/Pagination';
import { Breadcrumb } from '../../components/Breadcrumb';
import { Badge } from '../../components/Badge';

const STATUS_BADGE: Record<string, 'default' | 'primary' | 'success' | 'warning' | 'error'> = {
  active: 'success',
  inactive: 'default',
  pending: 'warning',
};

export const AdminDoctors: React.FC = () => {
  const [data, setData] = useState<any>({ items: [], total: 0, page: 1, limit: 10 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    doctorApi.list({ page: data.page, limit: data.limit })
      .then((res: any) => setData(res.data.data))
      .finally(() => setLoading(false));
  }, [data.page, data.limit]);

  const handlePageChange = (page: number) => setData((d: any) => ({ ...d, page }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-primaryText">Doctors</h1>
          <p className="text-secondaryText">Manage all doctors in the system</p>
        </div>
        <Breadcrumb items={[{ label: 'Admin' }, { label: 'Doctors' }]} />
      </div>

      <Table
        loading={loading}
        columns={[
          { key: 'doctorId', header: 'Doctor ID' },
          { key: 'userId', header: 'User' },
          { key: 'department', header: 'Department' },
          { key: 'specialization', header: 'Specialization' },
          { key: 'status', header: 'Status', render: (item: any) => <Badge variant={STATUS_BADGE[item.status] || 'default'}>{item.status}</Badge> },
          { key: 'consultationFee', header: 'Fee ($)', render: (item: any) => `$${item.consultationFee}` },
        ]}
        data={data.items}
        emptyMessage="No doctors found"
      />

      <Pagination page={data.page} totalPages={Math.ceil(data.total / data.limit)} total={data.total} onPageChange={handlePageChange} />
    </div>
  );
};

export default AdminDoctors;
