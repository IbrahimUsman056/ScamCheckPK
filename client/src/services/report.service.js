import axiosClient from '../api/axiosClient';

export async function createReport(payload) {
  const { data } = await axiosClient.post('/reports', payload);
  return data;
}

export async function getMyReports() {
  const { data } = await axiosClient.get('/reports/me');
  return data;
}

export async function getReportById(id) {
  const { data } = await axiosClient.get(`/reports/${id}`);
  return data;
}

export async function updateReport(id, payload) {
  const { data } = await axiosClient.patch(`/reports/${id}`, payload);
  return data;
}

export async function withdrawReport(id) {
  const { data } = await axiosClient.post(`/reports/${id}/withdraw`);
  return data;
}