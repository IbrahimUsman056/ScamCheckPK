import axiosClient from '../api/axiosClient';

export async function getSecurityEvents() {
  const { data } = await axiosClient.get('/security/events');
  return data;
}

export async function getAbuseEvents() {
  const { data } = await axiosClient.get('/security/abuse-events');
  return data;
}

export async function reviewAbuseEvent(id) {
  const { data } = await axiosClient.patch(`/security/abuse-events/${id}/review`);
  return data;
}

export async function getAuditLogs(params = {}) {
  const { data } = await axiosClient.get('/security/audit-logs', { params });
  return data;
}