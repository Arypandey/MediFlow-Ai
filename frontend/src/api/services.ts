import client from './client';

export const authApi = {
  register: (data: any) => client.post('/auth/register', data),
  login: (data: any) => client.post('/auth/login', data),
  logout: () => client.post('/auth/logout'),
  me: () => client.get('/auth/me'),
  forgotPassword: (data: any) => client.post('/auth/forgot-password', data),
  resetPassword: (data: any) => client.post('/auth/reset-password', data),
};

export const userApi = {
  list: (params?: any) => client.get('/users', { params }),
  get: (id: string) => client.get(`/users/${id}`),
  create: (data: any) => client.post('/users', data),
  update: (id: string, data: any) => client.put(`/users/${id}`, data),
  delete: (id: string) => client.delete(`/users/${id}`),
};

export const patientApi = {
  list: (params?: any) => client.get('/patients', { params }),
  get: (id: string) => client.get(`/patients/${id}`),
  create: (data: any) => client.post('/patients', data),
  update: (id: string, data: any) => client.put(`/patients/${id}`, data),
  delete: (id: string) => client.delete(`/patients/${id}`),
};

export const doctorApi = {
  list: (params?: any) => client.get('/doctors', { params }),
  get: (id: string) => client.get(`/doctors/${id}`),
  me: () => client.get('/doctors/me'),
  create: (data: any) => client.post('/doctors', data),
  update: (id: string, data: any) => client.put(`/doctors/${id}`, data),
  delete: (id: string) => client.delete(`/doctors/${id}`),
};

export const appointmentApi = {
  list: (params?: any) => client.get('/appointments', { params }),
  get: (id: string) => client.get(`/appointments/${id}`),
  create: (data: any) => client.post('/appointments', data),
  update: (id: string, data: any) => client.put(`/appointments/${id}`, data),
  delete: (id: string) => client.delete(`/appointments/${id}`),
};

export const medicalRecordApi = {
  list: (params?: any) => client.get('/medical-records', { params }),
  get: (id: string) => client.get(`/medical-records/${id}`),
  create: (data: any) => client.post('/medical-records', data),
  update: (id: string, data: any) => client.put(`/medical-records/${id}`, data),
  delete: (id: string) => client.delete(`/medical-records/${id}`),
};

export const prescriptionApi = {
  list: (params?: any) => client.get('/prescriptions', { params }),
  get: (id: string) => client.get(`/prescriptions/${id}`),
  create: (data: any) => client.post('/prescriptions', data),
  update: (id: string, data: any) => client.put(`/prescriptions/${id}`, data),
  delete: (id: string) => client.delete(`/prescriptions/${id}`),
};

export const labReportApi = {
  list: (params?: any) => client.get('/lab-reports', { params }),
  get: (id: string) => client.get(`/lab-reports/${id}`),
  create: (data: any) => client.post('/lab-reports', data),
  update: (id: string, data: any) => client.put(`/lab-reports/${id}`, data),
  delete: (id: string) => client.delete(`/lab-reports/${id}`),
};

export const paymentApi = {
  list: (params?: any) => client.get('/payments', { params }),
  get: (id: string) => client.get(`/payments/${id}`),
  create: (data: any) => client.post('/payments', data),
  update: (id: string, data: any) => client.put(`/payments/${id}`, data),
  delete: (id: string) => client.delete(`/payments/${id}`),
};

export const notificationApi = {
  list: (params?: any) => client.get('/notifications', { params }),
  create: (data: any) => client.post('/notifications', data),
  markRead: (id: string) => client.put(`/notifications/${id}/read`),
  delete: (id: string) => client.delete(`/notifications/${id}`),
};

export const departmentApi = {
  list: (params?: any) => client.get('/departments', { params }),
  create: (data: any) => client.post('/departments', data),
  update: (id: string, data: any) => client.put(`/departments/${id}`, data),
  delete: (id: string) => client.delete(`/departments/${id}`),
};

export interface DashboardStatsResponse {
  success: boolean;
  data: {
    stats: Record<string, number>;
  };
}

export const dashboardApi = {
  stats: () => client.get<DashboardStatsResponse>('/dashboard/stats'),
};

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp?: string;
}

export interface ChatResponse {
  reply: string;
  intent?: string;
  confidence?: number;
  success?: boolean;
}

export interface ChatConversation {
  message: string;
  response: string;
  timestamp: string;
}

export const chatApi = {
  send: (message: string, history?: ChatMessage[], context?: string) =>
    client.post<ChatResponse>('/chat', { message, history, context }),

  history: (params?: { page?: number; limit?: number }) =>
    client.get<{ conversations: ChatConversation[], pagination: any }>('/chat/history', { params }),

  clear: () => client.delete('/chat/history'),
};
