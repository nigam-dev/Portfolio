import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Skill, SkillDocument } from './skill.schema.js';
import { CreateSkillDto, UpdateSkillDto } from './dto/skill.dto.js';

@Injectable()
export class SkillsService {
  constructor(@InjectModel(Skill.name) private readonly skillModel: Model<SkillDocument>) {}

  findAll() {
    return this.skillModel.find().sort({ category: 1, order: 1 }).lean();
  }

  async create(dto: CreateSkillDto) {
    return this.skillModel.create(dto);
  }

  async update(id: string, dto: UpdateSkillDto) {
    const updated = await this.skillModel.findByIdAndUpdate(id, dto, { new: true });
    if (!updated) throw new NotFoundException('Skill not found');
    return updated;
  }

  async remove(id: string) {
    const deleted = await this.skillModel.findByIdAndDelete(id);
    if (!deleted) throw new NotFoundException('Skill not found');
    return deleted;
  }
}
