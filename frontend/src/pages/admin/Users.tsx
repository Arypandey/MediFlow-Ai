import React, { useEffect, useState } from 'react';
import { userApi } from '../../api/services';
import { Table } from '../../components/Table';
import { Pagination } from '../../components/Pagination';
import { Breadcrumb } from '../../components/Breadcrumb';
import { Badge } from '../../components/Badge';

const ROLE_BADGE: Record<string, 'default' | 'primary' | 'success' | 'warning' | 'error'> = {
  admin: 'primary',
  doctor: 'success',
  patient: 'warning',
  receptionist: 'default',
  staff: 'default',
};

const STATUS_BADGE: Record<string, 'default' | 'primary' | 'success' | 'warning' | 'error'> = {
  active: 'success',
  inactive: 'default',
  suspended: 'error',
};

export const AdminUsers: React.FC = () => {
  const [data, setData] = useState<any>({ items: [], total: 0, page: 1, limit: 10 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    userApi.list({ page: data.page, limit: data.limit })
      .then((res: any) => setData(res.data.data))
      .finally(() => setLoading(false));
  }, [data.page, data.limit]);

  const handlePageChange = (page: number) => setData((d: any) => ({ ...d, page }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-primaryText">Users</h1>
          <p className="text-secondaryText">Manage all system users</p>
        </div>
        <Breadcrumb items={[{ label: 'Admin' }, { label: 'Users' }]} />
      </div>

      <Table
        loading={loading}
        columns={[
          { key: 'name', header: 'Name' },
          { key: 'email', header: 'Email' },
          { key: 'role', header: 'Role', render: (item: any) => <Badge variant={ROLE_BADGE[item.role] || 'default'}>{item.role}</Badge> },
          { key: 'status', header: 'Status', render: (item: any) => <Badge variant={STATUS_BADGE[item.status] || 'default'}>{item.status}</Badge> },
          { key: 'lastLoginAt', header: 'Last Login' },
        ]}
        data={data.items}
        emptyMessage="No users found"
      />

      <Pagination page={data.page} totalPages={Math.ceil(data.total / data.limit)} total={data.total} onPageChange={handlePageChange} />
    </div>
  );
};

export default AdminUsers;
