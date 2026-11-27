import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 60000,
});

export const detectSingleImage = async (file, confThreshold = 0.25, iouThreshold = 0.45) => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('conf_threshold', confThreshold);
  formData.append('iou_threshold', iouThreshold);

  const response = await api.post('/detect', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

export const detectBatchImages = async (files, confThreshold = 0.25, iouThreshold = 0.45) => {
  const formData = new FormData();
  files.forEach((file) => formData.append('files', file));
  formData.append('conf_threshold', confThreshold);
  formData.append('iou_threshold', iouThreshold);

  const response = await api.post('/detect/batch', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

export const getStatistics = async () => {
  const response = await api.get('/statistics');
  return response.data;
};

export const getDetectionsHistory = async (skip = 0, limit = 50, species = '') => {
  const params = { skip, limit };
  if (species) params.species = species;
  const response = await api.get('/detections', { params });
  return response.data;
};

export const getSpeciesList = async () => {
  const response = await api.get('/species');
  return response.data;
};

export const getExportCsvUrl = () => '/api/export/csv';

export default api;
