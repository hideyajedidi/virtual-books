import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Teacher } from './school/teacher.entity';
import { Student } from './school/student.entity';
import { Classroom } from './school/classroom.entity';
import { ClassAssignment } from './school/class-assignment.entity';
import { User } from './auth/user.entity';
import * as bcrypt from 'bcrypt';
import { generateEmail } from './common/generate-email';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const teacherRepo    = app.get(getRepositoryToken(Teacher));
  const studentRepo    = app.get(getRepositoryToken(Student));
  const classroomRepo  = app.get(getRepositoryToken(Classroom));
  const assignmentRepo = app.get(getRepositoryToken(ClassAssignment));
  const userRepo       = app.get(getRepositoryToken(User));

  // Wipe
  await assignmentRepo.query('DELETE FROM class_assignments');
  await studentRepo.query('DELETE FROM students');
  await classroomRepo.query('DELETE FROM classrooms');
  await teacherRepo.query('DELETE FROM teachers');

  // ── Teachers ──
  const hashed = await bcrypt.hash('Enseignant2026!', 10);
  const t1 = await teacherRepo.save(teacherRepo.create({
    firstName: 'Mohamed', lastName: 'Trabelsi',
    displayName: 'محمد الترابلسي',
    email: generateEmail('Mohamed', 'Trabelsi'),
    password: hashed,
    subjects: ['رياضيات', 'قراءة'], grades: [1, 2, 3],
  }));
  const t2 = await teacherRepo.save(teacherRepo.create({
    firstName: 'Sara', lastName: 'Ben Ali',
    displayName: 'سارة بن علي',
    email: generateEmail('Sara', 'Ben Ali'),
    password: hashed,
    subjects: ['فرنسية', 'إيقاظ علمي'], grades: [2, 3],
  }));
  console.log(`✅ Teachers: ${t1.firstName} → ${t1.email}`);
  console.log(`✅           ${t2.firstName} → ${t2.email}`);

  // ── Classrooms ──
  const c1 = await classroomRepo.save(classroomRepo.create({ name: '1ère A', grade: 1, schoolYear: '2025-2026' }));
  const c2 = await classroomRepo.save(classroomRepo.create({ name: '2ème A', grade: 2, schoolYear: '2025-2026' }));
  const c3 = await classroomRepo.save(classroomRepo.create({ name: '3ème A', grade: 3, schoolYear: '2025-2026' }));
  console.log(`✅ Classrooms: ${c1.name}, ${c2.name}, ${c3.name}`);

  // ── Assignments ──
  await assignmentRepo.save(assignmentRepo.create({ teacherId: t1.id, classroomId: c1.id, schoolYear: '2025-2026' }));
  await assignmentRepo.save(assignmentRepo.create({ teacherId: t1.id, classroomId: c2.id, schoolYear: '2025-2026' }));
  await assignmentRepo.save(assignmentRepo.create({ teacherId: t2.id, classroomId: c3.id, schoolYear: '2025-2026' }));
  console.log(`✅ Assignments done`);

  // ── Get parent user ──
  const parentUser = await userRepo.findOne({ where: { email: 'parent@educap.tn' } });

  // ── Students ──
  const students = [
    { firstName: 'أحمد',   lastName: 'بن يوسف',  grade: 1, classroomId: c1.id },
    { firstName: 'فاطمة',  lastName: 'بوعلام',    grade: 1, classroomId: c1.id },
    { firstName: 'يوسف',   lastName: 'حمدي',      grade: 2, classroomId: c2.id },
    { firstName: 'مريم',   lastName: 'بن سالم',   grade: 2, classroomId: c2.id },
    { firstName: 'عمر',    lastName: 'الزهراني',  grade: 3, classroomId: c3.id },
    { firstName: 'خديجة',  lastName: 'بن عمر',    grade: 3, classroomId: c3.id },
    { firstName: 'إبراهيم', lastName: 'مصطفى',    grade: 1, classroomId: c1.id },
    { firstName: 'زينب',   lastName: 'العلوي',    grade: 2, classroomId: c2.id },
  ];

  const saved: Student[] = [];
  for (const s of students) {
    const student = await studentRepo.save(studentRepo.create(s));
    saved.push(student);
    console.log(`  👦 ${student.firstName} ${student.lastName} — السنة ${student.grade}`);
  }

  // Link parent to first student
  if (parentUser) {
    const firstStudent = saved[0];
    await userRepo.update(parentUser.id, { childStudentId: firstStudent.id });
    await studentRepo.update(firstStudent.id, { parentUserId: parentUser.id });
    console.log(`✅ Parent ${parentUser.name} (${parentUser.email}) linked to student #${firstStudent.id} (${firstStudent.firstName})`);
  } else {
    console.log('ℹ️  Parent user not found — create one via admin dashboard');
  }

  console.log('\n✅ School seed terminé');
  await app.close();
}
bootstrap();
