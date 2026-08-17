import axiosClient from '../api/axiosClient';

export async function uploadEvidence(reportId, files) {
  const formData = new FormData();
  files.forEach((file) => formData.append('files', file));

  const { data } = await axiosClient.post(
    `/reports/${reportId}/evidence`,
    formData,
    {
      headers: { 'Content-Type': 'multipart/form-data' },
    }
  );

  return data;
}

export async function getEvidenceForReport(reportId) {
  const { data } = await axiosClient.get(
    `/reports/${reportId}/evidence`
  );

  return data;
}

export async function openEvidenceFile(evidenceId) {
  const { data } = await axiosClient.get(
    `/evidence/${evidenceId}/download`
  );

  window.open(data.data.url, '_blank');
}