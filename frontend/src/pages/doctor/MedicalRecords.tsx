import React, { useEffect, useState } from 'react';
import { medicalRecordApi } from '../../api/services';
import { Table } from '../../components/Table';
import { Pagination } from '../../components/Pagination';
import { Breadcrumb } from '../../components/Breadcrumb';

export const DoctorMedicalRecords: React.FC = () => {
  const [data, setData] = useState<any>({ items: [], total: 0, page: 1, limit: 10 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    medicalRecordApi.list({ page: data.page, limit: data.limit })
      .then((res: any) => setData(res.data.data))
      .finally(() => setLoading(false));
  }, [data.page, data.limit]);

  const handlePageChange = (page: number) => setData((d: any) => ({ ...d, page }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-primaryText">Medical Records</h1>
          <p className="text-secondaryText">Manage patient medical records</p>
        </div>
        <Breadcrumb items={[{ label: 'Doctor' }, { label: 'Medical Records' }]} />
      </div>

      <Table
        loading={loading}
        columns={[
          { key: 'patientId', header: 'Patient' },
          { key: 'doctorId', header: 'Doctor' },
          { key: 'diagnosis', header: 'Diagnosis' },
          { key: 'treatment', header: 'Treatment' },
          { key: 'followUpDate', header: 'Follow Up' },
        ]}
        data={data.items}
        emptyMessage="No medical records found"
      />

      <Pagination page={data.page} totalPages={Math.ceil(data.total / data.limit)} total={data.total} onPageChange={handlePageChange} />
    </div>
  );
};

export default DoctorMedicalRecords;
