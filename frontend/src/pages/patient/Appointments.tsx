import React, { useEffect, useState } from 'react';
import { appointmentApi } from '../../api/services';
import { Table } from '../../components/Table';
import { Pagination } from '../../components/Pagination';
import { Breadcrumb } from '../../components/Breadcrumb';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Modal } from '../../components/Modal';
import { useToast } from '../../components/Toast';

const STATUS_BADGE: Record<string, 'default' | 'primary' | 'success' | 'warning' | 'error'> = {
  scheduled: 'primary',
  completed: 'success',
  cancelled: 'error',
  pending: 'warning',
};

export const PatientAppointments: React.FC = () => {
  const [data, setData] = useState<any>({ items: [], total: 0, page: 1, limit: 10 });
  const [loading, setLoading] = useState(true);
  const [appointmentToDelete, setAppointmentToDelete] = useState<any | null>(null);
  const [deleting, setDeleting] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    appointmentApi.list({ page: data.page, limit: data.limit })
      .then((res: any) => setData(res.data.data))
      .finally(() => setLoading(false));
  }, [data.page, data.limit]);

  const handlePageChange = (page: number) => setData((d: any) => ({ ...d, page }));

  const handleDelete = async () => {
    if (!appointmentToDelete) return;
    const appointmentId = appointmentToDelete._id || appointmentToDelete.id;
    if (!appointmentId) {
      toast('error', 'Unable to delete appointment: missing appointment ID');
      return;
    }

    setDeleting(true);
    try {
      await appointmentApi.delete(appointmentId);
      setData((current: any) => {
        const items = current.items.filter((item: any) => (item._id || item.id) !== appointmentId);
        const total = Math.max(current.total - 1, 0);
        return {
          ...current,
          items,
          total,
          page: items.length === 0 && current.page > 1 ? current.page - 1 : current.page,
        };
      });
      toast('success', 'Appointment deleted');
      setAppointmentToDelete(null);
    } catch (error: any) {
      toast('error', error.response?.data?.message || 'Failed to delete appointment');
    } finally {
      setDeleting(false);
    }
  };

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
        rowActions={(item) => (
          <Button
            size="sm"
            variant="danger"
            aria-label={`Delete appointment ${item._id || item.id}`}
            onClick={() => setAppointmentToDelete(item)}
          >
            Delete
          </Button>
        )}
      />

      <Pagination page={data.page} totalPages={Math.ceil(data.total / data.limit)} total={data.total} onPageChange={handlePageChange} />

      <Modal
        isOpen={appointmentToDelete !== null}
        onClose={() => {
          if (!deleting) setAppointmentToDelete(null);
        }}
        title="Delete appointment"
      >
        {appointmentToDelete && (
          <>
            <p className="text-primaryText">
              Delete this appointment? This action cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <Button variant="outline" disabled={deleting} onClick={() => setAppointmentToDelete(null)}>
                Cancel
              </Button>
              <Button variant="danger" loading={deleting} onClick={() => void handleDelete()}>
                Delete appointment
              </Button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
};

export default PatientAppointments;
