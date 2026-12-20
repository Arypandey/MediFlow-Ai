import React, { useEffect, useState } from 'react';
import { paymentApi } from '../../api/services';
import { Table } from '../../components/Table';
import { Pagination } from '../../components/Pagination';
import { Breadcrumb } from '../../components/Breadcrumb';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { useToast } from '../../components/Toast';

const STATUS_BADGE: Record<string, 'default' | 'primary' | 'success' | 'warning' | 'error'> = {
  paid: 'success',
  pending: 'warning',
  failed: 'error',
  refunded: 'default',
};

export const AdminBilling: React.FC = () => {
  const [data, setData] = useState<any>({ items: [], total: 0, page: 1, limit: 10 });
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    paymentApi.list({ page: data.page, limit: data.limit })
      .then((res: any) => setData(res.data.data))
      .finally(() => setLoading(false));
  }, [data.page, data.limit]);

  const handlePageChange = (page: number) => setData((d: any) => ({ ...d, page }));

  const handleMarkPaid = async (id: string) => {
    try {
      await paymentApi.update(id, { status: 'paid' });
      toast('success', 'Payment marked as paid');
      setData((d: any) => ({
        ...d,
        items: d.items.map((item: any) =>
          item._id === id ? { ...item, status: 'paid', paidAt: new Date() } : item
        ),
      }));
    } catch {
      toast('error', 'Failed to mark payment as paid');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-primaryText">Billing</h1>
          <p className="text-secondaryText">Manage payments and billing</p>
        </div>
        <Breadcrumb items={[{ label: 'Admin' }, { label: 'Billing' }]} />
      </div>

      <Table
        loading={loading}
        columns={[
          { key: 'patientId', header: 'Patient' },
          { key: 'appointmentId', header: 'Appointment' },
          { key: 'amount', header: 'Amount ($)', render: (item: any) => `$${item.amount}` },
          { key: 'type', header: 'Type' },
          { key: 'status', header: 'Status', render: (item: any) => <Badge variant={STATUS_BADGE[item.status] || 'default'}>{item.status}</Badge> },
          { key: 'paidAt', header: 'Paid At', render: (item: any) => item.paidAt ? new Date(item.paidAt).toLocaleDateString() : '—' },
          { key: 'transactionId', header: 'Transaction ID' },
          { key: 'actions', header: 'Action', render: (item: any) => item.status !== 'paid' ? (
            <Button size="sm" variant="primary" onClick={() => handleMarkPaid(item._id)}>Mark Paid</Button>
          ) : (
            <Badge variant="success">Paid</Badge>
          ) },
        ]}
        data={data.items}
        emptyMessage="No payments found"
      />

      <Pagination page={data.page} totalPages={Math.ceil(data.total / data.limit)} total={data.total} onPageChange={handlePageChange} />
    </div>
  );
};

export default AdminBilling;
