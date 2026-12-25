import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Profile, ProfileDocument } from './profile.schema.js';
import { UpdateProfileDto } from './dto/update-profile.dto.js';

@Injectable()
export class ProfileService {
  constructor(@InjectModel(Profile.name) private readonly model: Model<ProfileDocument>) {}

  async get() {
    const existing = await this.model.findOne().lean();
    if (existing) return existing;
    return this.model.create({
      name: 'Nigmanand Das',
      title: 'AI/LLM Engineer | Backend Engineer',
      location: 'Noida, India',
      email: 'nigmanand.dev@gmail.com',
      phone: '',
      linkedinUrl: '',
      githubUrl: '',
      summary: '',
    });
  }

  async update(dto: UpdateProfileDto) {
    const existing = await this.model.findOne();
    if (!existing) {
      return this.model.create(dto);
    }
    Object.assign(existing, dto);
    await existing.save();
    return existing;
  }
}
