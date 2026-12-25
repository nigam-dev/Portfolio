import axios from 'axios';
import type { Education, Experience, Profile, Project, Skill } from 'shared';

const apiBaseUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api';

export const api = axios.create({ baseURL: apiBaseUrl });

export async function fetchProfile(): Promise<Profile> {
  const { data } = await api.get<Profile>('/profile');
  return data;
}

export async function fetchSkills(): Promise<Skill[]> {
  const { data } = await api.get<Skill[]>('/skills');
  return data;
}

export async function fetchExperience(): Promise<Experience[]> {
  const { data } = await api.get<Experience[]>('/experience');
  return data;
}

export async function fetchProjects(): Promise<Project[]> {
  const { data } = await api.get<Project[]>('/projects');
  return data;
}

export async function fetchEducation(): Promise<Education[]> {
  const { data } = await api.get<Education[]>('/education');
  return data;
}

export type ChapterKey =
  | 'cover'
  | 'title'
  | 'toc'
  | 'preface'
  | 'skills'
  | 'experience'
  | 'projects'
  | 'education'
  | 'ask'
  | 'architecture'
  | 'back-cover';

export function trackChapterView(chapter: ChapterKey): void {
  // Fire-and-forget: a visitor's reading flow must never wait on this.
  api.post('/analytics/view', { chapter }).catch(() => {});
}
