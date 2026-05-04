import { NestFactory } from '@nestjs/core';
import { AppModule } from './src/app.module';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from './src/auth/user.entity';
import { Teacher } from './src/school/teacher.entity';
import { Repository } from 'typeorm';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const userRepo = app.get<Repository<User>>(getRepositoryToken(User));

  const admin = await userRepo.findOne({ where: { email: 'admin@educap.tn' } });
  if (admin) {
    console.log('--- ADMIN USER FOUND ---');
    console.log('ID:', admin.id, 'Email:', admin.email, 'Role:', admin.role, 'Active:', admin.isActive);
  } else {
    console.log('--- ADMIN USER NOT FOUND ---');
  }

  const teacherRepo = app.get(getRepositoryToken(Teacher));
  const teachers = await teacherRepo.find();
  console.log('--- TEACHERS FOUND ---');
  teachers.forEach(t => {
    console.log('ID:', t.id, 'Email:', t.email, 'Active:', t.isActive);
  });


  await app.close();
}
bootstrap();
