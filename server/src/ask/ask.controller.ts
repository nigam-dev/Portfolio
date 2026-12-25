import { Body, Controller, Post, Res, UseGuards } from '@nestjs/common';
import type { Response } from 'express';
import { AskRateLimitGuard } from './ask-rate-limit.guard.js';
import { AskDto } from './dto/ask.dto.js';
import { AskService } from './ask.service.js';

@Controller('ask')
export class AskController {
  constructor(private readonly askService: AskService) {}

  @UseGuards(AskRateLimitGuard)
  @Post()
  async ask(@Body() dto: AskDto, @Res() res: Response) {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache');

    try {
      for await (const chunk of this.askService.streamAnswer(dto.question, dto.context)) {
        res.write(chunk);
      }
    } finally {
      res.end();
    }
  }
}
