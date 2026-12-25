import { describe, expect, it } from 'vitest';
import type { BookData } from '../hooks/useBookData';
import { buildContentChunks } from './contentChunks.js';

const bookData: BookData = {
  profile: {
    name: 'Nigmanand Das',
    title: 'AI/LLM Engineer',
    location: 'Noida, India',
    email: 'nigmanand.dev@example.com',
    phone: '',
    linkedinUrl: '',
    githubUrl: '',
    summary: 'Builds AI-powered backends.',
  },
  skills: [
    { _id: '1', name: 'TypeScript', category: 'Programming Languages', order: 0 },
    { _id: '2', name: 'Python', category: 'Programming Languages', order: 1 },
    { _id: '3', name: 'LangChain', category: 'AI/LLM Engineering', order: 0 },
  ],
  experience: [
    {
      _id: 'e1',
      role: 'Backend Engineer',
      organization: 'NavGurukul',
      location: 'Remote',
      startDate: '2023-01',
      endDate: null,
      isCurrent: true,
      bullets: ['Built the voice-calling workflow.'],
      order: 0,
    },
  ],
  projects: [
    {
      _id: 'p1',
      slug: 'garud-hub',
      title: 'Garud Hub',
      subtitle: 'Drone marketplace',
      bullets: ['Built the backend.'],
      technologies: ['NestJS', 'Pinecone'],
      order: 0,
      published: true,
    },
  ],
  education: [
    { _id: 'ed1', institution: 'IGNOU', degree: 'BCA', location: 'India', startDate: '2023', endDate: '2027', order: 0 },
  ],
};

describe('buildContentChunks', () => {
  it('builds one chunk for the profile summary', () => {
    const chunks = buildContentChunks(bookData);
    const profileChunk = chunks.find((c) => c.id === 'profile');
    expect(profileChunk?.text).toContain('Nigmanand Das');
    expect(profileChunk?.text).toContain('Builds AI-powered backends.');
  });

  it('builds one chunk per experience entry, marking current roles as Present', () => {
    const chunks = buildContentChunks(bookData);
    const experienceChunk = chunks.find((c) => c.id === 'experience-e1');
    expect(experienceChunk?.text).toContain('Backend Engineer at NavGurukul');
    expect(experienceChunk?.text).toContain('Present');
    expect(experienceChunk?.text).toContain('Built the voice-calling workflow.');
  });

  it('builds one chunk per project, including its technologies', () => {
    const chunks = buildContentChunks(bookData);
    const projectChunk = chunks.find((c) => c.id === 'project-p1');
    expect(projectChunk?.text).toContain('Garud Hub');
    expect(projectChunk?.text).toContain('NestJS, Pinecone');
  });

  it('groups skills into one chunk per category', () => {
    const chunks = buildContentChunks(bookData);
    const languagesChunk = chunks.find((c) => c.id === 'skills-Programming Languages');
    const aiChunk = chunks.find((c) => c.id === 'skills-AI/LLM Engineering');
    expect(languagesChunk?.text).toContain('TypeScript');
    expect(languagesChunk?.text).toContain('Python');
    expect(aiChunk?.text).toContain('LangChain');
  });

  it('omits the education chunk when there is no education data', () => {
    const chunks = buildContentChunks({ ...bookData, education: [] });
    expect(chunks.find((c) => c.id === 'education')).toBeUndefined();
  });
});
