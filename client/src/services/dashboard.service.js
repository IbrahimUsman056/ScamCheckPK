import axiosClient from '../api/axiosClient';

export async function getDashboardStats() {
  const { data } = await axiosClient.get('/users/me/dashboard');
  return data;
}