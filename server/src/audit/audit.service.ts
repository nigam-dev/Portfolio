import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AuditLog, AuditLogDocument } from './audit-log.schema.js';

@Injectable()
export class AuditService {
  constructor(@InjectModel(AuditLog.name) private readonly auditModel: Model<AuditLogDocument>) {}

  async record(entry: {
    action: 'create' | 'update' | 'delete';
    entity: string;
    entityId: string;
    summary: string;
    actor: string;
  }) {
    await this.auditModel.create(entry);
  }

  async list(limit = 100) {
    return this.auditModel.find().sort({ createdAt: -1 }).limit(limit).lean();
  }
}
