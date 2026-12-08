import axios from 'axios';

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_SURVEY_ADMIN_BACKEND_URL,
  timeout: 30_000,
  withCredentials: true,
});

export const apiParticipant = axios.create({
  baseURL: import.meta.env.VITE_PARTICIPANT_BACKEND_URL,
  timeout: 30_000,
  withCredentials: true,
});
