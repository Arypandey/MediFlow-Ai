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
  available: 'success',
  busy: 'warning',
  off: 'default',
  'on-leave': 'warning',
};

interface DoctorFormData {
  name: string;
  email: string;
  password: string;
  phone: string;
  department: string;
  specialization: string;
  experience: string;
  consultationFee: string;
  availableDays: string;
  availableSlots: string;
}

const emptyDoctorForm: DoctorFormData = {
  name: '',
  email: '',
  password: '',
  phone: '',
  department: '',
  specialization: '',
  experience: '0',
  consultationFee: '0',
  availableDays: '',
  availableSlots: '',
};

const parseCsv = (value: string) => [...new Set(value.split(',').map((item) => item.trim()).filter(Boolean))];

export const AdminDoctors: React.FC = () => {
  const [data, setData] = useState<any>({ items: [], total: 0, page: 1, limit: 10 });
  const [loading, setLoading] = useState(true);
  const [departments, setDepartments] = useState<any[]>([]);
  const [doctorToEdit, setDoctorToEdit] = useState<any | null>(null);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [formData, setFormData] = useState<DoctorFormData>(emptyDoctorForm);
  const [saving, setSaving] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const { toast } = useToast();

  useEffect(() => {
    doctorApi.list({ page: data.page, limit: data.limit })
      .then((res: any) => setData(res.data.data))
      .catch((error: any) => toast('error', error.response?.data?.message || 'Failed to load doctors'))
      .finally(() => setLoading(false));
  }, [data.page, data.limit, refresh, toast]);

  useEffect(() => {
    departmentApi.list({ page: 1, limit: 50 })
      .then((res: any) => setDepartments(res.data.data?.items || res.data.data || []))
      .catch((error: any) => toast('error', error.response?.data?.message || 'Failed to load departments'));
  }, [toast]);

  const handlePageChange = (page: number) => setData((d: any) => ({ ...d, page }));

  const openEdit = (item: any) => {
    setDoctorToEdit(item);
    setFormData({
      ...emptyDoctorForm,
      department: item.department || '',
      specialization: item.specialization || '',
      experience: String(item.experience ?? 0),
      consultationFee: String(item.consultationFee || ''),
      availableDays: (item.availableDays || []).join(', '),
      availableSlots: (item.availableSlots || []).join(', '),
    });
  };

  const closeForm = () => {
    setDoctorToEdit(null);
    setAddModalOpen(false);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (doctorToEdit) {
        const doctorId = doctorToEdit._id || doctorToEdit.id;
        await doctorApi.update(doctorId, {
          department: formData.department,
          specialization: formData.specialization,
          experience: Number(formData.experience),
          consultationFee: Number(formData.consultationFee),
          availableDays: parseCsv(formData.availableDays),
          availableSlots: parseCsv(formData.availableSlots),
        });
        toast('success', 'Doctor updated successfully');
      } else {
        await doctorApi.create({
          ...formData,
          experience: Number(formData.experience),
          consultationFee: Number(formData.consultationFee),
          availableDays: parseCsv(formData.availableDays),
          availableSlots: parseCsv(formData.availableSlots),
        });
        toast('success', 'Doctor added successfully');
      }
      closeForm();
      setRefresh((value) => value + 1);
    } catch (error: any) {
      toast('error', error.response?.data?.message || 'Failed to save doctor');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: any) => {
    const doctorId = item._id || item.id;
    const doctorName = item.userId?.name || item.doctorId;
    if (!window.confirm(`Permanently remove ${doctorName} and their login account?`)) return;

    try {
      await doctorApi.delete(doctorId);
      toast('success', 'Doctor removed successfully');
      setRefresh((value) => value + 1);
    } catch (error: any) {
      toast('error', error.response?.data?.message || 'Failed to remove doctor');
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
      <div className="flex justify-end">
        <Button
          variant="primary"
          onClick={() => {
            setDoctorToEdit(null);
            setFormData(emptyDoctorForm);
            setAddModalOpen(true);
          }}
        >
          Add Doctor
        </Button>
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
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => openEdit(item)}>Edit</Button>
              <Button size="sm" variant="danger" onClick={() => handleDelete(item)}>Remove</Button>
            </div>
          ) },
        ]}
        data={data.items}
        emptyMessage="No doctors found"
      />

      <Pagination page={data.page} totalPages={Math.ceil(data.total / data.limit)} total={data.total} onPageChange={handlePageChange} />

      <Modal
        isOpen={doctorToEdit !== null || addModalOpen}
        onClose={closeForm}
        title={doctorToEdit ? 'Edit Doctor' : 'Add Doctor'}
      >
        {(doctorToEdit || addModalOpen) && (
          <form onSubmit={handleSave} className="space-y-4">
            {!doctorToEdit && (
              <>
                <div>
                  <label htmlFor="doctor-name" className="block text-sm font-medium text-primaryText mb-1">Full name</label>
                  <input id="doctor-name" required value={formData.name} onChange={(e) => setFormData((d) => ({ ...d, name: e.target.value }))} className="w-full border border-border rounded-lg px-3 py-2" />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="doctor-email" className="block text-sm font-medium text-primaryText mb-1">Email</label>
                    <input id="doctor-email" type="email" required value={formData.email} onChange={(e) => setFormData((d) => ({ ...d, email: e.target.value }))} className="w-full border border-border rounded-lg px-3 py-2" />
                  </div>
                  <div>
                    <label htmlFor="doctor-password" className="block text-sm font-medium text-primaryText mb-1">Initial password</label>
                    <input id="doctor-password" type="password" minLength={8} required value={formData.password} onChange={(e) => setFormData((d) => ({ ...d, password: e.target.value }))} className="w-full border border-border rounded-lg px-3 py-2" />
                  </div>
                </div>
                <div>
                  <label htmlFor="doctor-phone" className="block text-sm font-medium text-primaryText mb-1">Phone</label>
                  <input id="doctor-phone" value={formData.phone} onChange={(e) => setFormData((d) => ({ ...d, phone: e.target.value }))} className="w-full border border-border rounded-lg px-3 py-2" />
                </div>
              </>
            )}
            <div>
              <label htmlFor="doctor-department" className="block text-sm font-medium text-primaryText mb-1">Department</label>
              <select
                id="doctor-department"
                required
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
              <label htmlFor="doctor-specialization" className="block text-sm font-medium text-primaryText mb-1">Specialization</label>
              <input
                id="doctor-specialization"
                required
                value={formData.specialization}
                onChange={(e) => setFormData((d) => ({ ...d, specialization: e.target.value }))}
                className="w-full border border-border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label htmlFor="doctor-experience" className="block text-sm font-medium text-primaryText mb-1">Experience (years)</label>
              <input
                id="doctor-experience"
                type="number"
                min="0"
                required
                value={formData.experience}
                onChange={(e) => setFormData((d) => ({ ...d, experience: e.target.value }))}
                className="w-full border border-border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label htmlFor="doctor-fee" className="block text-sm font-medium text-primaryText mb-1">Consultation Fee (₹)</label>
              <input
                id="doctor-fee"
                type="number"
                min="0"
                required
                value={formData.consultationFee}
                onChange={(e) => setFormData((d) => ({ ...d, consultationFee: e.target.value }))}
                className="w-full border border-border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label htmlFor="doctor-days" className="block text-sm font-medium text-primaryText mb-1">Available Days</label>
              <input
                id="doctor-days"
                value={formData.availableDays}
                onChange={(e) => setFormData((d) => ({ ...d, availableDays: e.target.value }))}
                placeholder="Mon, Tue, Wed, Thu, Fri"
                className="w-full border border-border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <p className="mt-1 text-xs text-secondaryText">Use Mon, Tue, Wed, Thu, Fri, Sat, Sun.</p>
            </div>
            <div>
              <label htmlFor="doctor-slots" className="block text-sm font-medium text-primaryText mb-1">Available Time Slots</label>
              <input
                id="doctor-slots"
                value={formData.availableSlots}
                onChange={(e) => setFormData((d) => ({ ...d, availableSlots: e.target.value }))}
                placeholder="09:00, 10:00, 14:00"
                className="w-full border border-border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <p className="mt-1 text-xs text-secondaryText">Comma-separated 24-hour times (HH:mm). These appear in patient booking.</p>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={closeForm}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" loading={saving}>
                {doctorToEdit ? 'Save Changes' : 'Create Doctor'}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};

export default AdminDoctors;
