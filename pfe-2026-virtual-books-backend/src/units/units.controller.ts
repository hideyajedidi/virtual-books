import { Controller, Get, Post, Delete, Param, Query, Body } from '@nestjs/common';
import { UnitsService } from './units.service';

@Controller('units')
export class UnitsController {
  constructor(private readonly unitsService: UnitsService) {}

  @Get()
  async findAll(@Query('bookId') bookId?: string) {
    const bookIdNum = bookId ? parseInt(bookId, 10) : undefined;
    return this.unitsService.findAll(bookIdNum);
  }

  @Get('book/:bookId')
  async findByBook(@Param('bookId') bookId: string) {
    return this.unitsService.findByBookId(parseInt(bookId, 10));
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.unitsService.findOne(+id);
  }

  @Post()
  async create(@Body() body: any) {
    return this.unitsService.create(body);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.unitsService.remove(+id);
  }
}
