import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type ProfileDocument = HydratedDocument<Profile>;

@Schema({ timestamps: true })
export class Profile {
  @Prop({ required: true, trim: true })
  name!: string;

  @Prop({ required: true, trim: true })
  title!: string;

  @Prop({ trim: true, default: '' })
  location!: string;

  @Prop({ trim: true, default: '' })
  email!: string;

  @Prop({ trim: true, default: '' })
  phone!: string;

  @Prop({ trim: true, default: '' })
  linkedinUrl!: string;

  @Prop({ trim: true, default: '' })
  githubUrl!: string;

  @Prop({ default: '' })
  summary!: string;
}

export const ProfileSchema = SchemaFactory.createForClass(Profile);
