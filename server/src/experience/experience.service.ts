import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Experience, ExperienceDocument } from './experience.schema.js';
import { CreateExperienceDto, UpdateExperienceDto } from './dto/experience.dto.js';

@Injectable()
export class ExperienceService {
  constructor(@InjectModel(Experience.name) private readonly model: Model<ExperienceDocument>) {}

  findAll() {
    return this.model.find().sort({ order: 1 }).lean();
  }

  create(dto: CreateExperienceDto) {
    return this.model.create(dto);
  }

  async update(id: string, dto: UpdateExperienceDto) {
    const updated = await this.model.findByIdAndUpdate(id, dto, { new: true });
    if (!updated) throw new NotFoundException('Experience not found');
    return updated;
  }

  async remove(id: string) {
    const deleted = await this.model.findByIdAndDelete(id);
    if (!deleted) throw new NotFoundException('Experience not found');
    return deleted;
  }
}
