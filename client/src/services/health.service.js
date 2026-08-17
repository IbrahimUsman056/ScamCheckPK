import axiosClient from '../api/axiosClient';

export async function getHealth() {
  const { data } = await axiosClient.get('/health');
  return data;
}