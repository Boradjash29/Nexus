import axios from 'axios';
import BACKEND from '../config';

const api = axios.create({ baseURL: `${BACKEND}/api` });

api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

export default api;
