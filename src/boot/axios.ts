import { defineBoot } from '#q-app/wrappers';
import axios, { type AxiosInstance } from 'axios';
import { encrypt, decrypt } from './encrypt';

declare module 'vue' {
  interface ComponentCustomProperties {
    $axios: AxiosInstance;
    $api: AxiosInstance;
  }
}

const api = axios.create({
  baseURL: import.meta.env.VITE_BASE_URL || 'http://localhost:8080/euphoria/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('jwt');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  if (config.data) {
    config.data = encrypt(config.data);
  }
  return config;
});

api.interceptors.response.use((response) => {
  const body = response.data;

  if (body?.data && body?.iv) {
    try {
      return decrypt(body.data, body.iv);
    } catch (err) {
      console.error('Erro ao descriptografar resposta', err);
    }
  }

  return response;
});

export default defineBoot(({ app }) => {
  app.config.globalProperties.$axios = axios;
  app.config.globalProperties.$api = api;
});

export { api };
