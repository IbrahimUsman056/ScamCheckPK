import axiosClient from '../api/axiosClient';

export async function getModerationQueue(params = {}) {
  const { data } = await axiosClient.get('/moderator/reports', { params });
  return data;
}

export async function getReportForModeration(id) {
  const { data } = await axiosClient.get(`/moderator/reports/${id}`);
  return data;
}

export async function markUnderReview(id) {
  const { data } = await axiosClient.patch(`/moderator/reports/${id}/under-review`);
  return data;
}

export async function verifyReport(id, note) {
  const { data } = await axiosClient.patch(`/moderator/reports/${id}/verify`, { note });
  return data;
}

export async function rejectReport(id, note) {
  const { data } = await axiosClient.patch(`/moderator/reports/${id}/reject`, { note });
  return data;
}

export async function requestInfo(id, note) {
  const { data } = await axiosClient.post(`/moderator/reports/${id}/request-info`, { note });
  return data;
}

export async function flagSuspicious(id, note) {
  const { data } = await axiosClient.post(`/moderator/reports/${id}/flag-suspicious`, { note });
  return data;
}

export async function addModerationNote(id, note) {
  const { data } = await axiosClient.post(`/moderator/reports/${id}/notes`, { note });
  return data;
}

export async function getDisputeQueue() {
  const { data } = await axiosClient.get('/moderator/disputes');
  return data;
}

export async function resolveDispute(id, payload) {
  const { data } = await axiosClient.patch(`/moderator/disputes/${id}/resolve`, payload);
  return data;
}