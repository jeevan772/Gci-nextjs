import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest, tokenStore } from './client';

export interface LoginPayload {
  email: string;
  password: string;
  coarseLocation?: string;
  consentGiven?: boolean;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    email: string;
    fullName: string;
    role: string;
    studentCode?: string | null;
  };
}

export function useLogin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: LoginPayload) =>
      apiRequest<LoginResponse>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: (data) => {
      tokenStore.setTokens(data.accessToken, data.refreshToken);
      qc.invalidateQueries({ queryKey: ['me'] });
    },
  });
}

export function useLogout() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => apiRequest('/auth/logout', { method: 'POST' }),
    onSettled: () => {
      tokenStore.clear();
      qc.clear();
    },
  });
}

export function useMe(enabled = Boolean(tokenStore.get())) {
  return useQuery({
    queryKey: ['me'],
    queryFn: () => apiRequest('/auth/me'),
    enabled,
    retry: false,
  });
}

export function useCourses(enabled = true) {
  return useQuery({
    queryKey: ['courses'],
    queryFn: () => apiRequest<{ items: any[]; total: number }>('/courses'),
    enabled,
  });
}

export function useStudents(search = '', enabled = true) {
  return useQuery({
    queryKey: ['students', search],
    queryFn: () =>
      apiRequest<{ items: any[]; total: number }>(
        `/students${search ? `?search=${encodeURIComponent(search)}` : ''}`,
      ),
    enabled,
  });
}

export function useAttendance(date?: string, enabled = true) {
  return useQuery({
    queryKey: ['attendance', date],
    queryFn: () =>
      apiRequest<{ items: any[]; total: number; attendancePct: number }>(
        `/attendance${date ? `?date=${encodeURIComponent(date)}` : ''}`,
      ),
    enabled,
  });
}

export function useFees(enabled = true) {
  return useQuery({
    queryKey: ['fees'],
    queryFn: () => apiRequest<{ items: any[]; total: number }>('/fees'),
    enabled,
  });
}

export function useRecordFeePayment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      studentId: string;
      amountINR: number;
      channel: 'ONLINE' | 'OFFLINE_CASH';
      method: string;
      referenceNo?: string;
      idempotencyKey?: string;
      installmentNo?: number;
      notes?: string;
    }) =>
      apiRequest('/fees/record', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['fees'] });
      qc.invalidateQueries({ queryKey: ['reports', 'overview'] });
    },
  });
}

export function useCertificates(enabled = true) {
  return useQuery({
    queryKey: ['certificates'],
    queryFn: () => apiRequest<{ items: any[]; total: number }>('/certificates'),
    enabled,
  });
}

export function useIssueCertificate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (formData: FormData) =>
      apiRequest('/certificates/issue', {
        method: 'POST',
        body: formData,
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['certificates'] }),
  });
}

export async function downloadCertificatePdf(certificateId: string, filename: string) {
  const blob = await apiRequest<Blob>(`/certificates/${certificateId}/download`);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.endsWith('.pdf') ? filename : `${filename}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function useNotifications(enabled = true) {
  return useQuery({
    queryKey: ['notifications'],
    queryFn: () => apiRequest<{ items: any[]; total: number }>('/notifications'),
    enabled,
  });
}

export function useReportsOverview(enabled = true) {
  return useQuery({
    queryKey: ['reports', 'overview'],
    queryFn: () => apiRequest('/reports/overview'),
    enabled,
  });
}

export function useSecurityLogs(enabled = true) {
  return useQuery({
    queryKey: ['reports', 'security'],
    queryFn: () => apiRequest('/reports/security'),
    enabled,
  });
}
