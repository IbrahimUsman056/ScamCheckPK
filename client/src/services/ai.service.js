import axiosClient from '../api/axiosClient';

export async function analyzeDescription(description) {
  const { data } = await axiosClient.post('/ai/analyze-description', { description });
  return data;
}