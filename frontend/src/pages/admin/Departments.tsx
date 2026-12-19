import React, { useEffect, useState } from 'react';
import { userApi } from '../../api/services';
import { Table } from '../../components/Table';
import { Pagination } from '../../components/Pagination';
import { Breadcrumb } from '../../components/Breadcrumb';
import { Button } from '../../components/Button';
import { Modal } from '../../components/Modal';

export const AdminDepartments: React.FC = () => {
  const [data, setData] = useState<any>({ items: [], total: 0, page: 1, limit: 10 });
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', description: '' });

  useEffect(() => {
    userApi.list({ page: data.page, limit: data.limit, role: 'staff' })
      .then((res: any) => setData(res.data.data))
      .finally(() => setLoading(false));
  }, [data.page, data.limit]);

  const handlePageChange = (page: number) => setData((d: any) => ({ ...d, page }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-primaryText">Departments</h1>
          <p className="text-secondaryText">Manage hospital departments</p>
        </div>
        <Breadcrumb items={[{ label: 'Admin' }, { label: 'Departments' }]} />
        <Button variant="primary" onClick={() => setModalOpen(true)}>Add Department</Button>
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Add Department">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-primaryText mb-1">Department Name</label>
            <input value={formData.name} onChange={(e) => setFormData((d) => ({ ...d, name: e.target.value }))} className="w-full border border-border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-primaryText mb-1">Description</label>
            <textarea value={formData.description} onChange={(e) => setFormData((d) => ({ ...d, description: e.target.value }))} className="w-full border border-border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" rows={3} />
          </div>
        </div>
      </Modal>

      <Table
        loading={loading}
        columns={[
          { key: 'department', header: 'Department' },
          { key: 'specialization', header: 'Specialization' },
          { key: 'createdAt', header: 'Created' },
        ]}
        data={data.items}
        emptyMessage="No departments found"
      />

      <Pagination page={data.page} totalPages={Math.ceil(data.total / data.limit)} total={data.total} onPageChange={handlePageChange} />
    </div>
  );
};

export default AdminDepartments;
