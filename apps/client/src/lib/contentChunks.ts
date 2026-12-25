import type { BookData } from '../hooks/useBookData';

export interface ContentChunk {
  id: string;
  text: string;
}

export function buildContentChunks(data: BookData): ContentChunk[] {
  const chunks: ContentChunk[] = [];

  chunks.push({ id: 'profile', text: `${data.profile.name}, ${data.profile.title}. ${data.profile.summary}` });

  for (const entry of data.experience) {
    chunks.push({
      id: `experience-${entry._id}`,
      text: `${entry.role} at ${entry.organization} (${entry.startDate} - ${entry.isCurrent ? 'Present' : entry.endDate}). ${entry.bullets.join(' ')}`,
    });
  }

  for (const project of data.projects) {
    chunks.push({
      id: `project-${project._id}`,
      text: `Project "${project.title}" — ${project.subtitle}. ${project.bullets.join(' ')} Technologies used: ${project.technologies.join(', ')}.`,
    });
  }

  const byCategory = new Map<string, string[]>();
  for (const skill of data.skills) {
    const list = byCategory.get(skill.category) ?? [];
    list.push(skill.name);
    byCategory.set(skill.category, list);
  }
  for (const [category, names] of byCategory.entries()) {
    chunks.push({ id: `skills-${category}`, text: `Skills in ${category}: ${names.join(', ')}.` });
  }

  if (data.education.length > 0) {
    chunks.push({
      id: 'education',
      text: data.education.map((e) => `${e.degree} at ${e.institution} (${e.startDate} - ${e.endDate})`).join('. '),
    });
  }

  return chunks;
}
