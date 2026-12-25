import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Education, EducationSchema } from './education.schema.js';
import { EducationService } from './education.service.js';
import { EducationController } from './education.controller.js';
import { AuditModule } from '../audit/audit.module.js';

@Module({
  imports: [MongooseModule.forFeature([{ name: Education.name, schema: EducationSchema }]), AuditModule],
  controllers: [EducationController],
  providers: [EducationService],
})
export class EducationModule {}
