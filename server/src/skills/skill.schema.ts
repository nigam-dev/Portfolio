import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type SkillDocument = HydratedDocument<Skill>;

export const SKILL_CATEGORIES = [
  'Programming Languages',
  'AI/LLM Engineering',
  'Backend Development',
  'Databases and Data Systems',
  'Cloud and Engineering',
  'Frontend',
] as const;

@Schema({ timestamps: true })
export class Skill {
  @Prop({ required: true, trim: true })
  name!: string;

  @Prop({ required: true, enum: SKILL_CATEGORIES })
  category!: string;

  @Prop({ default: 0 })
  order!: number;
}

export const SkillSchema = SchemaFactory.createForClass(Skill);
