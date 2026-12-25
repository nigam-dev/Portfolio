import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Skill, SkillSchema } from './skill.schema.js';
import { SkillsService } from './skills.service.js';
import { SkillsController } from './skills.controller.js';
import { AuditModule } from '../audit/audit.module.js';

@Module({
  imports: [MongooseModule.forFeature([{ name: Skill.name, schema: SkillSchema }]), AuditModule],
  controllers: [SkillsController],
  providers: [SkillsService],
})
export class SkillsModule {}
