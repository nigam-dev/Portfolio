import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Project, ProjectDocument } from './project.schema.js';
import { CreateProjectDto, UpdateProjectDto } from './dto/project.dto.js';

@Injectable()
export class ProjectsService {
  constructor(@InjectModel(Project.name) private readonly model: Model<ProjectDocument>) {}

  findPublished() {
    return this.model.find({ published: true }).sort({ order: 1 }).lean();
  }

  findAllForAdmin() {
    return this.model.find().sort({ order: 1 }).lean();
  }

  create(dto: CreateProjectDto) {
    return this.model.create(dto);
  }

  async update(id: string, dto: UpdateProjectDto) {
    const updated = await this.model.findByIdAndUpdate(id, dto, { new: true });
    if (!updated) throw new NotFoundException('Project not found');
    return updated;
  }

  async remove(id: string) {
    const deleted = await this.model.findByIdAndDelete(id);
    if (!deleted) throw new NotFoundException('Project not found');
    return deleted;
  }
}
