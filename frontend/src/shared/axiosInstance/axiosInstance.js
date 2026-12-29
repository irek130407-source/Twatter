import axios from 'axios';
import { authStorage } from '../lib/storage/authStorage';

export const axiosinstance = axios.create({
  baseURL: import.meta.env.VITE_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosinstance.interceptors.request.use((config) => {
  const access = authStorage.getAccessToken();

  if (access) {
    config.headers.Authorization = `Bearer ${access}`;
  }
  return config;
});

axiosinstance.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = authStorage.getRefreshToken();

        const { data } = await axios.post(`${import.meta.env.VITE_BASE_URL}/api/auth/refresh`, {
          refreshToken,
        });

        authStorage.setTokens({ accessToken: data.accessToken, refreshToken: data.refreshToken });

        originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
        return axiosinstance(originalRequest);
      } catch (err) {
        authStorage.clear();

        return Promise.reject(err);
      }
    }

    return Promise.reject(error);
  },
);
