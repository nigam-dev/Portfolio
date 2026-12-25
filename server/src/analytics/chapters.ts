export const CHAPTER_KEYS = [
  'cover',
  'title',
  'toc',
  'preface',
  'skills',
  'experience',
  'projects',
  'education',
  'ask',
  'architecture',
  'back-cover',
] as const;

export type ChapterKey = (typeof CHAPTER_KEYS)[number];
