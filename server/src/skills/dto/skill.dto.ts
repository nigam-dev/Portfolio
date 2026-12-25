import { IsIn, IsInt, IsOptional, IsString, MinLength } from 'class-validator';
import { SKILL_CATEGORIES } from '../skill.schema.js';

export class CreateSkillDto {
  @IsString()
  @MinLength(1)
  name!: string;

  @IsIn(SKILL_CATEGORIES)
  category!: (typeof SKILL_CATEGORIES)[number];

  @IsOptional()
  @IsInt()
  order: number = 0;
}

export class UpdateSkillDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  name?: string;

  @IsOptional()
  @IsIn(SKILL_CATEGORIES)
  category?: (typeof SKILL_CATEGORIES)[number];

  @IsOptional()
  @IsInt()
  order?: number;
}
