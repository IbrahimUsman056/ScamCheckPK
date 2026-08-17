import axiosClient from '../api/axiosClient';

export async function getMe() {
  const { data } = await axiosClient.get('/users/me');
  return data;
}

export async function updateMe(payload) {
  const { data } = await axiosClient.patch('/users/me', payload);
  return data;
}

export async function getSearchHistory() {
  const { data } = await axiosClient.get('/users/me/history');
  return data;
}

export async function deleteSearchHistoryItem(id) {
  const { data } = await axiosClient.delete(`/users/me/history/${id}`);
  return data;
}

export async function clearSearchHistory() {
  const { data } = await axiosClient.delete('/users/me/history');
  return data;
}