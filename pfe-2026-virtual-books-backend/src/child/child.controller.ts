import { Controller, Get, Patch, Param, Request, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard, Roles } from '../auth/roles.guard';
import { ChildService } from './child.service';

@Controller('child')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles('parent')
export class ChildController {
  constructor(private childService: ChildService) {}

  @Get(':id/books')
  getBooks(@Param('id') id: string, @Request() req: any) {
    return this.childService.getBooks(+id, req.user.id);
  }

  @Get(':id/dashboard')
  getDashboard(@Param('id') id: string, @Request() req: any) {
    return this.childService.getDashboard(+id, req.user.id);
  }

  @Get(':id/homeworks')
  getHomeworks(@Param('id') id: string, @Request() req: any) {
    return this.childService.getHomeworks(+id, req.user.id);
  }

  @Patch(':id/homeworks/:hwId/seen')
  markSeen(@Param('id') id: string, @Param('hwId') hwId: string, @Request() req: any) {
    return this.childService.markSeen(+id, req.user.id, +hwId);
  }

  @Patch(':id/homeworks/:hwId/start')
  markStarted(@Param('id') id: string, @Param('hwId') hwId: string, @Request() req: any) {
    return this.childService.markStarted(+id, req.user.id, +hwId);
  }

  @Get(':id/progress')
  getProgress(@Param('id') id: string, @Request() req: any) {
    return this.childService.getProgress(+id, req.user.id);
  }
}
