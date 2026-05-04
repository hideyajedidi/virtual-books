import { Controller, Post, Body, Res, HttpException, HttpStatus, Logger } from '@nestjs/common';
import type { Response } from 'express';
import { TtsService } from './tts.service';

@Controller('tts')
export class TtsController {
  private readonly logger = new Logger(TtsController.name);

  constructor(private readonly ttsService: TtsService) {}

  @Post()
  async generate(
    @Body('text') text: string,
    @Body('lang') lang: string = 'ar',
    @Res() res: Response,
  ) {
    this.logger.log(`POST /tts — text="${text}" lang="${lang}"`);

    if (!text?.trim()) {
      throw new HttpException('text is required', HttpStatus.BAD_REQUEST);
    }

    try {
      const audioBuffer = await this.ttsService.generateAudio(text.trim(), lang || 'ar');
      this.logger.log(`Sending ${audioBuffer.length} bytes as audio/mpeg`);

      res.setHeader('Content-Type', 'audio/mpeg');
      res.setHeader('Content-Length', audioBuffer.length);
      res.setHeader('Cache-Control', 'no-cache');
      res.end(audioBuffer);
    } catch (err) {
      this.logger.error(`TTS failed: ${err.message}`);
      res.status(204).end();
    }
  }
}
