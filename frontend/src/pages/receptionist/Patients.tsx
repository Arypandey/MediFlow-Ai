import React, { useEffect, useState } from 'react';
import { patientApi } from '../../api/services';
import { Table } from '../../components/Table';
import { Pagination } from '../../components/Pagination';
import { Breadcrumb } from '../../components/Breadcrumb';
import { Badge } from '../../components/Badge';

const GENDER_BADGE: Record<string, 'default' | 'primary' | 'success' | 'warning' | 'error'> = {
  male: 'primary',
  female: 'success',
  other: 'default',
};

export const ReceptionistPatients: React.FC = () => {
  const [data, setData] = useState<any>({ items: [], total: 0, page: 1, limit: 10 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    patientApi.list({ page: data.page, limit: data.limit })
      .then((res: any) => setData(res.data.data))
      .finally(() => setLoading(false));
  }, [data.page, data.limit]);

  const handlePageChange = (page: number) => setData((d: any) => ({ ...d, page }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-primaryText">Patients</h1>
          <p className="text-secondaryText">Manage patient registrations</p>
        </div>
        <Breadcrumb items={[{ label: 'Receptionist' }, { label: 'Patients' }]} />
      </div>

      <Table
        loading={loading}
        columns={[
          { key: 'patientId', header: 'Patient ID' },
          { key: 'userId', header: 'User' },
          { key: 'gender', header: 'Gender', render: (item: any) => <Badge variant={GENDER_BADGE[item.gender] || 'default'}>{item.gender}</Badge> },
          { key: 'bloodGroup', header: 'Blood Group' },
          { key: 'city', header: 'City' },
        ]}
        data={data.items}
        emptyMessage="No patients found"
      />

      <Pagination page={data.page} totalPages={Math.ceil(data.total / data.limit)} total={data.total} onPageChange={handlePageChange} />
    </div>
  );
};

export default ReceptionistPatients;
