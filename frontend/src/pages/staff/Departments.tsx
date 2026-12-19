import React, { useCallback, useEffect, useState } from 'react';
import { Breadcrumb } from '../../components/Breadcrumb';
import { departmentApi } from '../../api/services';

interface Department {
  _id?: string;
  name?: string;
  description?: string;
  status?: string;
  doctorCount?: number;
  createdAt?: string;
}

export const StaffDepartments: React.FC = () => {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);

  const loadDepartments = useCallback(async () => {
    try {
      const res = await departmentApi.list({ page: 1, limit: 50 });
      setDepartments(res.data.data?.items || []);
    } catch {
      setDepartments([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDepartments();
  }, [loadDepartments]);

  if (loading) return <div className="flex h-screen items-center justify-center">Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-primaryText">Departments</h1>
          <p className="text-secondaryText">Manage hospital departments</p>
        </div>
        <Breadcrumb items={[{ label: 'Staff' }, { label: 'Departments' }]} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatsCardPlaceholder title="Total Departments" value={departments.length} variant="primary" />
        <StatsCardPlaceholder title="Active" value={departments.filter((d) => d.status === 'active').length} variant="success" />
      </div>

      <div className="card p-6">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border">
                <th className="pb-2 text-sm font-medium text-secondaryText">Department</th>
                <th className="pb-2 text-sm font-medium text-secondaryText">Doctors</th>
                <th className="pb-2 text-sm font-medium text-secondaryText">Status</th>
                <th className="pb-2 text-sm font-medium text-secondaryText">Created</th>
              </tr>
            </thead>
            <tbody>
              {departments.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-secondaryText">No departments found.</td>
                </tr>
              ) : (
                departments.map((d) => (
                  <tr key={d._id} className="border-b border-border/50 hover:bg-blue-50 transition-colors">
                    <td className="py-3 text-sm text-primaryText">{d.name || '—'}</td>
                    <td className="py-3 text-sm text-secondaryText">{d.doctorCount ?? '—'}</td>
                    <td className="py-3 text-sm">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          d.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                        }`}
                      >
                        {d.status || '—'}
                      </span>
                    </td>
                    <td className="py-3 text-sm text-secondaryText">{d.createdAt || '—'}</td>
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

const StatsCardPlaceholder: React.FC<{ title: string; value: string | number; variant?: string }> = ({ title, value }) => (
  <div className="p-4 rounded-lg border border-border bg-card">
    <p className="text-sm text-secondaryText">{title}</p>
    <p className="text-lg font-bold text-primaryText">{value}</p>
  </div>
);

export default StaffDepartments;
