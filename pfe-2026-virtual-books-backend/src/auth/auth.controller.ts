import { Controller, Post, Get, Patch, Body, Param, UseGuards, Request } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AuthService } from './auth.service';
import { UserRole } from './user.entity';
import { RolesGuard, Roles } from './roles.guard';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('login')
  login(@Body() body: { email: string; password: string }) {
    return this.authService.login(body.email, body.password);
  }

  @Post('register')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  register(@Body() body: { email?: string; password: string; name: string; role: UserRole; childStudentId?: number }) {
    return this.authService.register(body);
  }

  @Get('me')
  @UseGuards(AuthGuard('jwt'))
  getMe(@Request() req: any) {
    return req.user;
  }

  @Get('users')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  getUsers() {
    return this.authService.findAll();
  }

  @Patch('users/:id/toggle')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  toggleUser(@Param('id') id: string) {
    return this.authService.toggleActive(+id);
  }

  @Patch('users/:id/reset-password')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  resetPassword(@Param('id') id: string, @Body() body: { password: string }) {
    return this.authService.resetPassword(+id, body.password);
  }
}
