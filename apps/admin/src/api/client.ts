import axios from 'axios';
import type { Education, Experience, Profile, Project, Skill, AuditLogEntry } from 'shared';

const apiBaseUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api';

export const api = axios.create({ baseURL: apiBaseUrl });

const TOKEN_KEY = 'portfolio_admin_token';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export async function login(email: string, password: string) {
  const { data } = await api.post<{ accessToken: string; user: { id: string; email: string; role: string } }>(
    '/auth/login',
    { email, password },
  );
  return data;
}

export const ProfileApi = {
  get: () => api.get<Profile>('/profile').then((r) => r.data),
  update: (dto: Partial<Profile>) => api.put<Profile>('/profile', dto).then((r) => r.data),
};

export const SkillsApi = {
  list: () => api.get<Skill[]>('/skills').then((r) => r.data),
  create: (dto: Partial<Skill>) => api.post<Skill>('/skills', dto).then((r) => r.data),
  update: (id: string, dto: Partial<Skill>) => api.put<Skill>(`/skills/${id}`, dto).then((r) => r.data),
  remove: (id: string) => api.delete(`/skills/${id}`).then((r) => r.data),
};

export const ExperienceApi = {
  list: () => api.get<Experience[]>('/experience').then((r) => r.data),
  create: (dto: Partial<Experience>) => api.post<Experience>('/experience', dto).then((r) => r.data),
  update: (id: string, dto: Partial<Experience>) =>
    api.put<Experience>(`/experience/${id}`, dto).then((r) => r.data),
  remove: (id: string) => api.delete(`/experience/${id}`).then((r) => r.data),
};

export const ProjectsApi = {
  listAdmin: () => api.get<Project[]>('/projects/admin').then((r) => r.data),
  create: (dto: Partial<Project>) => api.post<Project>('/projects', dto).then((r) => r.data),
  update: (id: string, dto: Partial<Project>) => api.put<Project>(`/projects/${id}`, dto).then((r) => r.data),
  remove: (id: string) => api.delete(`/projects/${id}`).then((r) => r.data),
};

export const EducationApi = {
  list: () => api.get<Education[]>('/education').then((r) => r.data),
  create: (dto: Partial<Education>) => api.post<Education>('/education', dto).then((r) => r.data),
  update: (id: string, dto: Partial<Education>) => api.put<Education>(`/education/${id}`, dto).then((r) => r.data),
  remove: (id: string) => api.delete(`/education/${id}`).then((r) => r.data),
};

export const AuditLogsApi = {
  list: () => api.get<AuditLogEntry[]>('/audit-logs').then((r) => r.data),
};

export interface AnalyticsSummary {
  totals: Record<string, number>;
  daily: { date: string; views: Record<string, number> }[];
}

export const AnalyticsApi = {
  summary: () => api.get<AnalyticsSummary>('/analytics/summary').then((r) => r.data),
};
