import React, { useEffect, useState } from 'react';
import { prescriptionApi } from '../../api/services';
import { Table } from '../../components/Table';
import { Pagination } from '../../components/Pagination';
import { Breadcrumb } from '../../components/Breadcrumb';
import { Badge } from '../../components/Badge';

const renderMedicines = (item: any) => {
  if (!item.medicines || item.medicines.length === 0) return '—';
  return item.medicines.map((m: any) => `${m.name} · ${m.dosage} · ${m.frequency} · ${m.duration}`).join(', ');
};

export const PatientPrescriptions: React.FC = () => {
  const [data, setData] = useState<any>({ items: [], total: 0, page: 1, limit: 10 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    prescriptionApi.list({ page: data.page, limit: data.limit })
      .then((res: any) => setData(res.data.data))
      .finally(() => setLoading(false));
  }, [data.page, data.limit]);

  const handlePageChange = (page: number) => setData((d: any) => ({ ...d, page }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-primaryText">Prescriptions</h1>
          <p className="text-secondaryText">View your prescriptions</p>
        </div>
        <Breadcrumb items={[{ label: 'Patient' }, { label: 'Prescriptions' }]} />
      </div>

      <Table
        loading={loading}
        columns={[
          { key: 'doctorId', header: 'Doctor', render: (item: any) => item.doctorId?.doctorId || item.doctorId || '—' },
          { key: 'diagnosis', header: 'Diagnosis' },
          { key: 'medicines', header: 'Medicines (Dosage · Frequency · Duration)', render: renderMedicines },
          { key: 'notes', header: 'Notes' },
          { key: 'issuedAt', header: 'Issued', render: (item: any) => item.issuedAt ? new Date(item.issuedAt).toLocaleDateString() : '—' },
        ]}
        data={data.items}
        emptyMessage="No prescriptions found"
      />

      <Pagination page={data.page} totalPages={Math.ceil(data.total / data.limit)} total={data.total} onPageChange={handlePageChange} />
    </div>
  );
};

export default PatientPrescriptions;
