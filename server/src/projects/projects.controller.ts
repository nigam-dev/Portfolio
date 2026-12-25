import { Body, Controller, Delete, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import type { JwtPayload } from '../auth/strategies/jwt.strategy.js';
import { AuditService } from '../audit/audit.service.js';
import { ProjectsService } from './projects.service.js';
import { CreateProjectDto, UpdateProjectDto } from './dto/project.dto.js';

@Controller('projects')
export class ProjectsController {
  constructor(
    private readonly projectsService: ProjectsService,
    private readonly auditService: AuditService,
  ) {}

  @Get()
  findPublished() {
    return this.projectsService.findPublished();
  }

  @UseGuards(JwtAuthGuard)
  @Get('admin')
  findAllForAdmin() {
    return this.projectsService.findAllForAdmin();
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  async create(@Body() dto: CreateProjectDto, @CurrentUser() user: JwtPayload) {
    const project = await this.projectsService.create(dto);
    await this.auditService.record({
      action: 'create',
      entity: 'Project',
      entityId: project._id.toString(),
      summary: `Added project "${project.title}"`,
      actor: user.email,
    });
    return project;
  }

  @UseGuards(JwtAuthGuard)
  @Put(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateProjectDto, @CurrentUser() user: JwtPayload) {
    const project = await this.projectsService.update(id, dto);
    await this.auditService.record({
      action: 'update',
      entity: 'Project',
      entityId: id,
      summary: `Updated project "${project.title}"`,
      actor: user.email,
    });
    return project;
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async remove(@Param('id') id: string, @CurrentUser() user: JwtPayload) {
    const project = await this.projectsService.remove(id);
    await this.auditService.record({
      action: 'delete',
      entity: 'Project',
      entityId: id,
      summary: `Deleted project "${project.title}"`,
      actor: user.email,
    });
    return { success: true };
  }
}
