import React, { useEffect, useState } from 'react';
import { doctorApi, departmentApi } from '../../api/services';
import { Table } from '../../components/Table';
import { Pagination } from '../../components/Pagination';
import { Breadcrumb } from '../../components/Breadcrumb';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Modal } from '../../components/Modal';
import { useToast } from '../../components/Toast';

const STATUS_BADGE: Record<string, 'default' | 'primary' | 'success' | 'warning' | 'error'> = {
  active: 'success',
  inactive: 'default',
  pending: 'warning',
};

export const AdminDoctors: React.FC = () => {
  const [data, setData] = useState<any>({ items: [], total: 0, page: 1, limit: 10 });
  const [loading, setLoading] = useState(true);
  const [departments, setDepartments] = useState<any[]>([]);
  const [doctorToEdit, setDoctorToEdit] = useState<any | null>(null);
  const [formData, setFormData] = useState({ department: '', specialization: '', consultationFee: '' });
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    doctorApi.list({ page: data.page, limit: data.limit })
      .then((res: any) => setData(res.data.data))
      .finally(() => setLoading(false));
  }, [data.page, data.limit]);

  useEffect(() => {
    departmentApi.list({ page: 1, limit: 50 })
      .then((res: any) => setDepartments(res.data.data?.items || res.data.data || []))
      .catch(() => setDepartments([]));
  }, []);

  const handlePageChange = (page: number) => setData((d: any) => ({ ...d, page }));

  const openEdit = (item: any) => {
    setDoctorToEdit(item);
    setFormData({
      department: item.department || '',
      specialization: item.specialization || '',
      consultationFee: String(item.consultationFee || ''),
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!doctorToEdit) return;
    const doctorId = doctorToEdit._id || doctorToEdit.id;
    setSaving(true);
    try {
      await doctorApi.update(doctorId, {
        department: formData.department,
        specialization: formData.specialization,
        consultationFee: Number(formData.consultationFee),
      });
      toast('success', 'Doctor updated successfully');
      setDoctorToEdit(null);
      setData((d: any) => ({
        ...d,
        items: d.items.map((item: any) =>
          (item._id || item.id) === doctorId
            ? { ...item, department: formData.department, specialization: formData.specialization, consultationFee: Number(formData.consultationFee) }
            : item
        ),
      }));
    } catch (error: any) {
      toast('error', error.response?.data?.message || 'Failed to update doctor');
    } finally {
      setSaving(false);
    }
  };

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
          { key: 'userId', header: 'User', render: (item: any) => item.userId?.name || item.userId || '—' },
          { key: 'department', header: 'Department' },
          { key: 'specialization', header: 'Specialization' },
          { key: 'status', header: 'Status', render: (item: any) => <Badge variant={STATUS_BADGE[item.status] || 'default'}>{item.status}</Badge> },
          { key: 'consultationFee', header: 'Fee (₹)', render: (item: any) => `₹${item.consultationFee}` },
          { key: 'actions', header: 'Action', render: (item: any) => (
            <Button size="sm" variant="outline" onClick={() => openEdit(item)}>
              Edit Department
            </Button>
          ) },
        ]}
        data={data.items}
        emptyMessage="No doctors found"
      />

      <Pagination page={data.page} totalPages={Math.ceil(data.total / data.limit)} total={data.total} onPageChange={handlePageChange} />

      <Modal
        isOpen={doctorToEdit !== null}
        onClose={() => setDoctorToEdit(null)}
        title="Edit Doctor"
      >
        {doctorToEdit && (
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-primaryText mb-1">Department</label>
              <select
                value={formData.department}
                onChange={(e) => setFormData((d) => ({ ...d, department: e.target.value }))}
                className="w-full border border-border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select department</option>
                {departments.map((d) => (
                  <option key={d._id} value={d.name}>{d.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-primaryText mb-1">Specialization</label>
              <input
                value={formData.specialization}
                onChange={(e) => setFormData((d) => ({ ...d, specialization: e.target.value }))}
                className="w-full border border-border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-primaryText mb-1">Consultation Fee (₹)</label>
              <input
                type="number"
                value={formData.consultationFee}
                onChange={(e) => setFormData((d) => ({ ...d, consultationFee: e.target.value }))}
                className="w-full border border-border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setDoctorToEdit(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" loading={saving}>
                Save Changes
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};

export default AdminDoctors;
