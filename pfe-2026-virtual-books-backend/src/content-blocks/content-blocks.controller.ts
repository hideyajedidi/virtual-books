import { Controller, Get, Post, Put, Delete, Param, Query, Body } from '@nestjs/common';
import { ContentBlocksService } from './content-blocks.service';

@Controller('content-blocks')
export class ContentBlocksController {
  constructor(private readonly contentBlocksService: ContentBlocksService) {}

  @Get()
  async findAll(@Query('lessonId') lessonId?: string) {
    const lessonIdNum = lessonId ? parseInt(lessonId, 10) : undefined;
    return this.contentBlocksService.findAll(lessonIdNum);
  }

  @Get('lesson/:lessonId')
  async findByLesson(@Param('lessonId') lessonId: string) {
    return this.contentBlocksService.findByLessonId(parseInt(lessonId, 10));
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.contentBlocksService.findOne(+id);
  }

  @Post()
  async create(@Body() body: any) {
    return this.contentBlocksService.create(body);
  }

  @Post('bulk')
  async createBulk(@Body() body: any[]) {
    return this.contentBlocksService.createBulk(body);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() body: any) {
    return this.contentBlocksService.update(+id, body);
  }

  @Delete('lesson/:lessonId')
  async deleteByLesson(@Param('lessonId') lessonId: string) {
    return this.contentBlocksService.deleteByLesson(parseInt(lessonId, 10));
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.contentBlocksService.remove(+id);
  }
}
