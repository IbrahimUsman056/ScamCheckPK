import axiosClient from '../api/axiosClient';

export async function createDispute(payload) {
  const { data } = await axiosClient.post('/disputes', payload);
  return data;
}

export async function getMyDisputes() {
  const { data } = await axiosClient.get('/disputes/me');
  return data;
}