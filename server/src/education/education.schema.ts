import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type EducationDocument = HydratedDocument<Education>;

@Schema({ timestamps: true })
export class Education {
  @Prop({ required: true, trim: true })
  institution!: string;

  @Prop({ required: true, trim: true })
  degree!: string;

  @Prop({ trim: true, default: '' })
  location!: string;

  @Prop({ required: true, trim: true })
  startDate!: string;

  @Prop({ required: true, trim: true })
  endDate!: string;

  @Prop({ default: 0 })
  order!: number;
}

export const EducationSchema = SchemaFactory.createForClass(Education);
