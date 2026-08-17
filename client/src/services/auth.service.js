import axiosClient from '../api/axiosClient';

export async function registerUser(payload) {
  const { data } = await axiosClient.post('/auth/register', payload);
  return data;
}

export async function verifyEmail(token) {
  const { data } = await axiosClient.post('/auth/verify-email', { token });
  return data;
}

export async function loginUser(payload) {
  const { data } = await axiosClient.post('/auth/login', payload);
  return data;
}

export async function refreshSession() {
  const { data } = await axiosClient.post('/auth/refresh');
  return data;
}

export async function logoutUser() {
  const { data } = await axiosClient.post('/auth/logout');
  return data;
}

export async function forgotPassword(email) {
  const { data } = await axiosClient.post('/auth/forgot-password', { email });
  return data;
}

export async function resetPassword(payload) {
  const { data } = await axiosClient.post('/auth/reset-password', payload);
  return data;
}

export async function changePassword(payload) {
  const { data } = await axiosClient.post('/auth/change-password', payload);
  return data;
}