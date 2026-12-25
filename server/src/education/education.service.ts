import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Education, EducationDocument } from './education.schema.js';
import { CreateEducationDto, UpdateEducationDto } from './dto/education.dto.js';

@Injectable()
export class EducationService {
  constructor(@InjectModel(Education.name) private readonly model: Model<EducationDocument>) {}

  findAll() {
    return this.model.find().sort({ order: 1 }).lean();
  }

  create(dto: CreateEducationDto) {
    return this.model.create(dto);
  }

  async update(id: string, dto: UpdateEducationDto) {
    const updated = await this.model.findByIdAndUpdate(id, dto, { new: true });
    if (!updated) throw new NotFoundException('Education entry not found');
    return updated;
  }

  async remove(id: string) {
    const deleted = await this.model.findByIdAndDelete(id);
    if (!deleted) throw new NotFoundException('Education entry not found');
    return deleted;
  }
}
