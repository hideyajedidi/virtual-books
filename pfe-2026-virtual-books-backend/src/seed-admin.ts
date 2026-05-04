import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { AuthService } from './auth/auth.service';
import { UserRole } from './auth/user.entity';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const authService = app.get(AuthService);

  try {
    await authService.register({
      email: 'admin@educap.tn',
      password: 'Admin2026!',
      name: 'Administrateur',
      role: UserRole.ADMIN,
    });
    console.log('✅ Compte admin créé : admin@educap.tn / Admin2026!');
  } catch (e: any) {
    console.log('ℹ️', e.message);
  }

  await app.close();
}
bootstrap();
