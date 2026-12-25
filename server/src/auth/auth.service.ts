import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { JwtService } from '@nestjs/jwt';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { User, UserDocument } from './user.schema.js';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    private readonly jwtService: JwtService,
  ) {}

  async validateLogin(email: string, password: string) {
    const user = await this.userModel.findOne({ email: email.toLowerCase() });
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }
    const matches = await bcrypt.compare(password, user.passwordHash);
    if (!matches) {
      throw new UnauthorizedException('Invalid email or password');
    }
    const payload = { sub: user._id.toString(), email: user.email, role: user.role };
    return {
      accessToken: await this.jwtService.signAsync(payload),
      user: { id: user._id.toString(), email: user.email, role: user.role },
    };
  }

  async ensureAdminUser(email: string, plainPassword: string) {
    const existing = await this.userModel.findOne({ email: email.toLowerCase() });
    if (existing) return existing;
    const passwordHash = await bcrypt.hash(plainPassword, 12);
    return this.userModel.create({ email: email.toLowerCase(), passwordHash, role: 'admin' });
  }
}
