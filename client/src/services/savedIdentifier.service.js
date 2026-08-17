import axiosClient from '../api/axiosClient';

export async function saveIdentifier(payload) {
  const { data } = await axiosClient.post('/saved', payload);
  return data;
}

export async function getSavedIdentifiers() {
  const { data } = await axiosClient.get('/saved');
  return data;
}

export async function deleteSavedIdentifier(id) {
  const { data } = await axiosClient.delete(`/saved/${id}`);
  return data;
}