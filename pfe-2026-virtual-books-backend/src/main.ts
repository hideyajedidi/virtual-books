import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.enableCors(); // <--- Enable CORS
  
  // Serve static audio files from both dist and project root
  const audioDir = join(process.cwd(), 'uploads', 'audio');
  console.log(`Serving audio files from: ${audioDir}`);
  app.useStaticAssets(audioDir, {
    prefix: '/uploads/audio/',
  });
  
  await app.listen(process.env.PORT ?? 3001); // <--- Use 3001
}
bootstrap();
