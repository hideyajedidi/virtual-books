import { Controller, Get, Post, Delete, Param, Query, Body } from '@nestjs/common';
import { LessonsService } from './lessons.service';

@Controller('lessons')
export class LessonsController {
  constructor(private readonly lessonsService: LessonsService) {}

  @Get()
  async findAll(@Query('unitId') unitId?: string) {
    const unitIdNum = unitId ? parseInt(unitId, 10) : undefined;
    return this.lessonsService.findAll(unitIdNum);
  }

  @Get('unit/:unitId')
  async findByUnit(@Param('unitId') unitId: string) {
    return this.lessonsService.findByUnitId(parseInt(unitId, 10));
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.lessonsService.findOne(+id);
  }

  @Post()
  async create(@Body() body: any) {
    return this.lessonsService.create(body);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.lessonsService.remove(+id);
  }
}
