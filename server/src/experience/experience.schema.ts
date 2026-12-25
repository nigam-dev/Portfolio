import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type ExperienceDocument = HydratedDocument<Experience>;

@Schema({ timestamps: true })
export class Experience {
  @Prop({ required: true, trim: true })
  role!: string;

  @Prop({ required: true, trim: true })
  organization!: string;

  @Prop({ trim: true, default: '' })
  location!: string;

  @Prop({ required: true, trim: true })
  startDate!: string;

  @Prop({ type: String, default: null })
  endDate!: string | null;

  @Prop({ default: false })
  isCurrent!: boolean;

  @Prop({ type: [String], default: [] })
  bullets!: string[];

  @Prop({ default: 0 })
  order!: number;
}

export const ExperienceSchema = SchemaFactory.createForClass(Experience);
