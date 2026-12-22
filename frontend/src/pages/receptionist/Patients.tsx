import React, { useEffect, useState } from 'react';
import { patientApi, authApi } from '../../api/services';
import { Table } from '../../components/Table';
import { Pagination } from '../../components/Pagination';
import { Breadcrumb } from '../../components/Breadcrumb';
import { Badge } from '../../components/Badge';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';

const GENDER_BADGE: Record<string, 'default' | 'primary' | 'success' | 'warning' | 'error'> = {
  male: 'primary',
  female: 'success',
  other: 'default',
};

interface PatientForm {
  name: string;
  email: string;
  password: string;
  phone: string;
  dateOfBirth: string;
  gender: 'male' | 'female' | 'other';
  bloodGroup: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  medicalHistory: string;
  allergies: string;
}

export const ReceptionistPatients: React.FC = () => {
  const [data, setData] = useState<any>({ items: [], total: 0, page: 1, limit: 10 });
  const [loading, setLoading] = useState(true);
  const [showRegister, setShowRegister] = useState(false);
  const [form, setForm] = useState<PatientForm>({
    name: '',
    email: '',
    password: '',
    phone: '',
    dateOfBirth: '',
    gender: 'male',
    bloodGroup: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
    medicalHistory: '',
    allergies: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    patientApi.list({ page: data.page, limit: data.limit })
      .then((res: any) => setData(res.data.data))
      .finally(() => setLoading(false));
  }, [data.page, data.limit]);

  const handlePageChange = (page: number) => setData((d: any) => ({ ...d, page }));

  const handleChange = (key: keyof PatientForm, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccess(null);

    try {

      await authApi.register({
        name: form.name,
        email: form.email,
        password: form.password,
        phone: form.phone,
        dateOfBirth: form.dateOfBirth,
        gender: form.gender,
        bloodGroup: form.bloodGroup,
        address: form.address,
        city: form.city,
        state: form.state,
        pincode: form.pincode,
        emergencyContactName: form.emergencyContactName,
        emergencyContactPhone: form.emergencyContactPhone,
        medicalHistory: form.medicalHistory,
        allergies: form.allergies ? form.allergies.split(',').map((a) => a.trim()) : [],
      });

      setSuccess('Patient registered successfully!');
      setForm({
        name: '', email: '', password: '', phone: '', dateOfBirth: '', gender: 'male',
        bloodGroup: '', address: '', city: '', state: '', pincode: '',
        emergencyContactName: '', emergencyContactPhone: '', medicalHistory: '', allergies: '',
      });
      setShowRegister(false);

      patientApi.list({ page: 1, limit: data.limit })
        .then((res: any) => setData(res.data.data));
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to register patient. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-primaryText">Patients</h1>
          <p className="text-secondaryText">Manage patient registrations</p>
        </div>
        <Button
          onClick={() => { setShowRegister(!showRegister); setError(null); setSuccess(null); }}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"
        >
          {showRegister ? 'Hide' : '+'} Register Patient
        </Button>
        <Breadcrumb items={[{ label: 'Receptionist' }, { label: 'Patients' }]} />
      </div>

      {showRegister && (
        <div className="card p-6 bg-white shadow-sm">
          <h2 className="text-lg font-semibold text-primaryText mb-4 flex items-center gap-2">
            <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M43 12l-3.607 3.607c-.16.16-.376.256-.591.256s-.431-.096-.591-.256L24 12l-3.607-3.607c-.16-.16-.256-.376-.256-.591s.096-.431.256-.591l11-11c.16-.16.376-.256.591-.256s.431.096.591.256l11 11c.16.16.256.376.256.591s-.096.431-.256.591L43 12z" />
            </svg>
            Register New Patient
          </h2>

          {error && (
            <div className="mb-4 p-3 rounded bg-red-50 text-red-700 text-sm border border-red-100">
              {error}
            </div>
          )}
          {success && (
            <div className="mb-4 p-3 rounded bg-green-50 text-green-700 text-sm border border-green-100">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="col-span-2 lg:col-span-3">
              <label className="block text-sm font-medium text-secondaryText mb-1">Full Name</label>
              <Input
                value={form.name}
                onChange={(e) => handleChange('name', e.target.value)}
                placeholder="e.g. Rahul Sharma"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-secondaryText mb-1">Email</label>
              <Input
                type="email"
                value={form.email}
                onChange={(e) => handleChange('email', e.target.value)}
                placeholder="rahul@example.com"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-secondaryText mb-1">Password</label>
              <Input
                type="password"
                value={form.password}
                onChange={(e) => handleChange('password', e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-secondaryText mb-1">Phone</label>
              <Input
                type="tel"
                value={form.phone}
                onChange={(e) => handleChange('phone', e.target.value)}
                placeholder="+91 90000 00000"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-secondaryText mb-1">Date of Birth</label>
              <Input
                type="date"
                value={form.dateOfBirth}
                onChange={(e) => handleChange('dateOfBirth', e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-secondaryText mb-1">Gender</label>
              <select
                value={form.gender}
                onChange={(e) => handleChange('gender', e.target.value as any)}
                className="block w-full p-2 border border-border rounded-lg bg-white text-primaryText"
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-secondaryText mb-1">Blood Group</label>
              <Input
                value={form.bloodGroup}
                onChange={(e) => handleChange('bloodGroup', e.target.value)}
                placeholder="e.g. O+"
              />
            </div>
            <div className="col-span-2 lg:col-span-3">
              <label className="block text-sm font-medium text-secondaryText mb-1">Address</label>
              <Input
                value={form.address}
                onChange={(e) => handleChange('address', e.target.value)}
                placeholder="123 MG Road, Delhi"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-secondaryText mb-1">City</label>
              <Input
                value={form.city}
                onChange={(e) => handleChange('city', e.target.value)}
                placeholder="Delhi"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-secondaryText mb-1">State</label>
              <Input
                value={form.state}
                onChange={(e) => handleChange('state', e.target.value)}
                placeholder="Delhi"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-secondaryText mb-1">Pincode</label>
              <Input
                value={form.pincode}
                onChange={(e) => handleChange('pincode', e.target.value)}
                placeholder="110001"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-secondaryText mb-1">Emergency Contact Name</label>
              <Input
                value={form.emergencyContactName}
                onChange={(e) => handleChange('emergencyContactName', e.target.value)}
                placeholder="Sunita Sharma"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-secondaryText mb-1">Emergency Contact Phone</label>
              <Input
                type="tel"
                value={form.emergencyContactPhone}
                onChange={(e) => handleChange('emergencyContactPhone', e.target.value)}
                placeholder="+91 90000 00099"
              />
            </div>
            <div className="col-span-2 lg:col-span-3">
              <label className="block text-sm font-medium text-secondaryText mb-1">Medical History</label>
              <Input
                value={form.medicalHistory}
                onChange={(e) => handleChange('medicalHistory', e.target.value)}
                placeholder="None / Diabetes / Hypertension..."
              />
            </div>
            <div className="col-span-2 lg:col-span-3">
              <label className="block text-sm font-medium text-secondaryText mb-1">Allergies (comma separated)</label>
              <Input
                value={form.allergies}
                onChange={(e) => handleChange('allergies', e.target.value)}
                placeholder="Penicillin, Dust..."
              />
            </div>
            <div className="col-span-2 lg:col-span-3 flex gap-2">
              <Button
                type="submit"
                disabled={submitting}
                className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed flex-1 py-3"
              >
                {submitting ? 'Registering...' : 'Register Patient'}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowRegister(false)}
                className="flex-1 py-3"
              >
                Cancel
              </Button>
            </div>
          </form>
        </div>
      )}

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
