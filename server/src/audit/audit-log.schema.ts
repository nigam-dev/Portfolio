import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type AuditLogDocument = HydratedDocument<AuditLog>;

@Schema({ timestamps: true })
export class AuditLog {
  @Prop({ required: true, enum: ['create', 'update', 'delete'] })
  action!: 'create' | 'update' | 'delete';

  @Prop({ required: true })
  entity!: string;

  @Prop({ required: true })
  entityId!: string;

  @Prop({ required: true })
  summary!: string;

  @Prop({ required: true })
  actor!: string;
}

export const AuditLogSchema = SchemaFactory.createForClass(AuditLog);
