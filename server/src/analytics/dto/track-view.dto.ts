import { IsIn } from 'class-validator';
import { CHAPTER_KEYS } from '../chapters.js';
import type { ChapterKey } from '../chapters.js';

export class TrackViewDto {
  @IsIn(CHAPTER_KEYS)
  chapter!: ChapterKey;
}
