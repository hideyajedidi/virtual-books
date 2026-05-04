import {
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
  Body,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { ReadAloudService } from './read-aloud.service';

@Controller('read-aloud')
export class ReadAloudController {
  private readonly logger = new Logger(ReadAloudController.name);

  constructor(private readonly readAloudService: ReadAloudService) {}

  /**
   * POST /read-aloud/submit
   *
   * Multipart form fields:
   *   audio         – audio blob (webm/wav/mp3)
   *   referenceText – the sentence the child should have read
   *
   * Returns:
   *   { score, feedback, incorrectWords }
   */
  @Post('submit')
  @UseInterceptors(
    FileInterceptor('audio', {
      storage: memoryStorage(),
      limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB max
    }),
  )
  async submit(
    @UploadedFile() audio: Express.Multer.File,
    @Body('referenceText') referenceText: string,
  ) {
    this.logger.log(
      `POST /read-aloud/submit — file=${audio?.originalname ?? 'none'} ref="${referenceText}"`,
    );

    if (!audio?.buffer) {
      throw new HttpException('audio file is required', HttpStatus.BAD_REQUEST);
    }
    if (!referenceText?.trim()) {
      throw new HttpException('referenceText is required', HttpStatus.BAD_REQUEST);
    }

    try {
      const result = await this.readAloudService.evaluateReading(
        audio.buffer,
        referenceText.trim(),
      );
      this.logger.log(`Result: score=${result.score} incorrectWords=${result.incorrectWords}`);
      return result;
    } catch (err) {
      this.logger.error(`Read-aloud evaluation failed: ${err.message}`);
      throw new HttpException(
        'Speech evaluation failed. Please try again.',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
