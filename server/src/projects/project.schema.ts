import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type ProjectDocument = HydratedDocument<Project>;

@Schema({ timestamps: true })
export class Project {
  @Prop({ required: true, unique: true, trim: true, lowercase: true })
  slug!: string;

  @Prop({ required: true, trim: true })
  title!: string;

  @Prop({ trim: true, default: '' })
  subtitle!: string;

  @Prop({ type: [String], default: [] })
  bullets!: string[];

  @Prop({ type: [String], default: [] })
  technologies!: string[];

  @Prop({ default: 0 })
  order!: number;

  @Prop({ default: true })
  published!: boolean;
}

export const ProjectSchema = SchemaFactory.createForClass(Project);
