export type SkillCategory =
  | 'Programming Languages'
  | 'AI/LLM Engineering'
  | 'Backend Development'
  | 'Databases and Data Systems'
  | 'Cloud and Engineering'
  | 'Frontend';

export interface Skill {
  _id?: string;
  name: string;
  category: SkillCategory;
  order: number;
}

export interface Profile {
  _id?: string;
  name: string;
  title: string;
  location: string;
  email: string;
  phone: string;
  linkedinUrl: string;
  githubUrl: string;
  summary: string;
}

export interface ExperienceBullet {
  text: string;
}

export interface Experience {
  _id?: string;
  role: string;
  organization: string;
  location: string;
  startDate: string;
  endDate: string | null;
  isCurrent: boolean;
  bullets: string[];
  order: number;
}

export interface Project {
  _id?: string;
  slug: string;
  title: string;
  subtitle: string;
  bullets: string[];
  technologies: string[];
  order: number;
  published: boolean;
}

export interface Education {
  _id?: string;
  institution: string;
  degree: string;
  location: string;
  startDate: string;
  endDate: string;
  order: number;
}

export interface AuditLogEntry {
  _id?: string;
  action: 'create' | 'update' | 'delete';
  entity: string;
  entityId: string;
  summary: string;
  actor: string;
  createdAt: string;
}
