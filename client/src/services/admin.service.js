import axiosClient from '../api/axiosClient';

export async function getAnalytics() {
  const { data } = await axiosClient.get('/admin/analytics');
  return data;
}

export async function getUsers(params = {}) {
  const { data } = await axiosClient.get('/admin/users', { params });
  return data;
}

export async function updateUserStatus(id, status) {
  const { data } = await axiosClient.patch(`/admin/users/${id}/status`, { status });
  return data;
}

export async function updateUserRole(id, role) {
  const { data } = await axiosClient.patch(`/admin/users/${id}/role`, { role });
  return data;
}

export async function getAdminCategories() {
  const { data } = await axiosClient.get('/admin/categories');
  return data;
}

export async function createCategory(payload) {
  const { data } = await axiosClient.post('/admin/categories', payload);
  return data;
}

export async function updateCategory(id, payload) {
  const { data } = await axiosClient.patch(`/admin/categories/${id}`, payload);
  return data;
}

export async function getHighRiskIdentifiers() {
  const { data } = await axiosClient.get('/admin/identifiers/high-risk');
  return data;
}

export async function blockIdentifier(id, reason) {
  const { data } = await axiosClient.patch(`/admin/identifiers/${id}/block`, { reason });
  return data;
}

export async function unblockIdentifier(id) {
  const { data } = await axiosClient.patch(`/admin/identifiers/${id}/unblock`);
  return data;
}

export async function getAllReports(params = {}) {
  const { data } = await axiosClient.get('/admin/reports', { params });
  return data;
}

export async function getSystemSettings() {
  const { data } = await axiosClient.get('/admin/settings');
  return data;
}

export async function updateSystemSetting(key, value) {
  const { data } = await axiosClient.patch(`/admin/settings/${key}`, { value });
  return data;
}