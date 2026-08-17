import axiosClient from '../api/axiosClient';

export async function searchIdentifier(type, value) {
  const { data } = await axiosClient.get('/search', { params: { type, value } });
  return data;
}