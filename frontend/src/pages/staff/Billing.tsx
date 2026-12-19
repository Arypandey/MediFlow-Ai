import React, { useCallback, useEffect, useState } from 'react';
import { Breadcrumb } from '../../components/Breadcrumb';
import { paymentApi } from '../../api/services';

const StatsCardPlaceholder: React.FC<{ title: string; value: string | number; variant?: string }> = ({ title, value }) => (
  <div className="p-4 rounded-lg border border-border bg-card">
    <p className="text-sm text-secondaryText">{title}</p>
    <p className="text-lg font-bold text-primaryText">{value}</p>
  </div>
);

interface Payment {
  _id?: string;
  patientId?: string;
  appointmentId?: string;
  amount?: number;
  type?: string;
  status?: string;
  transactionId?: string;
  createdAt?: string;
}

export const StaffBilling: React.FC = () => {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);

  const loadPayments = useCallback(async () => {
    try {
      const res = await paymentApi.list({ page: 1, limit: 50 });
      setPayments(res.data.data?.items || []);
    } catch {
      setPayments([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPayments();
  }, [loadPayments]);

  if (loading) return <div className="flex h-screen items-center justify-center">Loading...</div>;

  const totalAmount = payments.reduce((sum, p) => sum + (p.amount || 0), 0);
  const pendingAmount = payments
    .filter((p) => p.status === 'pending')
    .reduce((sum, p) => sum + (p.amount || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-primaryText">Billing</h1>
          <p className="text-secondaryText">Process billing and payments</p>
        </div>
        <Breadcrumb items={[{ label: 'Staff' }, { label: 'Billing' }]} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatsCardPlaceholder title="Total Collected" value={totalAmount.toFixed(2)} variant="success" />
        <StatsCardPlaceholder title="Pending" value={pendingAmount.toFixed(2)} variant="warning" />
        <StatsCardPlaceholder title="Total Transactions" value={payments.length} variant="primary" />
      </div>

      <div className="card p-6">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border">
                <th className="pb-2 text-sm font-medium text-secondaryText">Transaction</th>
                <th className="pb-2 text-sm font-medium text-secondaryText">Amount</th>
                <th className="pb-2 text-sm font-medium text-secondaryText">Status</th>
                <th className="pb-2 text-sm font-medium text-secondaryText">Type</th>
                <th className="pb-2 text-sm font-medium text-secondaryText">Date</th>
              </tr>
            </thead>
            <tbody>
              {payments.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-secondaryText">No billing records found.</td>
                </tr>
              ) : (
                payments.map((p) => (
                  <tr key={p._id} className="border-b border-border/50 hover:bg-blue-50 transition-colors">
                    <td className="py-3 text-sm text-primaryText">{p.transactionId || '—'}</td>
                    <td className="py-3 text-sm text-secondaryText">{p.amount != null ? `$${p.amount}` : '—'}</td>
                    <td className="py-3 text-sm">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          p.status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                        }`}
                      >
                        {p.status || '—'}
                      </span>
                    </td>
                    <td className="py-3 text-sm text-secondaryText">{p.type || '—'}</td>
                    <td className="py-3 text-sm text-secondaryText">{p.createdAt || '—'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default StaffBilling;
