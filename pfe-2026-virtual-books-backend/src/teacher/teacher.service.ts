import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ClassAssignment } from '../school/class-assignment.entity';
import { Student } from '../school/student.entity';
import { CurriculumProgress } from '../progress/curriculum-progress.entity';
import { LearningSession } from '../sessions/learning-session.entity';
import { Homework } from './homework.entity';
import { HomeworkNotification } from './homework-notification.entity';
import { Lesson } from '../lessons/lesson.entity';

@Injectable()
export class TeacherService {
  constructor(
    @InjectRepository(ClassAssignment)   private assignRepo: Repository<ClassAssignment>,
    @InjectRepository(Student)           private studentRepo: Repository<Student>,
    @InjectRepository(CurriculumProgress) private progressRepo: Repository<CurriculumProgress>,
    @InjectRepository(LearningSession)   private sessionRepo: Repository<LearningSession>,
    @InjectRepository(Homework)          private homeworkRepo: Repository<Homework>,
    @InjectRepository(HomeworkNotification) private notifRepo: Repository<HomeworkNotification>,
    @InjectRepository(Lesson)            private lessonRepo: Repository<Lesson>,
  ) {}

  // ── Classes ──────────────────────────────────────────────────
  async getMyClasses(teacherId: number) {
    console.log(`[TeacherService] Loading classes for teacher ID: ${teacherId}`);
    const assignments = await this.assignRepo.find({
      where: { teacherId },
      relations: ['classroom', 'classroom.students'],
      order: {
        classroom: {
          grade: 'ASC',
          name: 'ASC',
        },
      },
    });

    console.log(`[TeacherService] Found ${assignments.length} assignments`);
    return assignments.map(a => ({
      assignmentId: a.id,
      classroom: {
        id: a.classroom.id,
        name: a.classroom.name,
        grade: a.classroom.grade,
        schoolYear: a.classroom.schoolYear,
        studentCount: a.classroom.students?.length || 0,
      },
    }));
  }

  async getClassStudents(teacherId: number, classroomId: number) {
    // Verify teacher owns this class
    const assignment = await this.assignRepo.findOne({ where: { teacherId, classroomId } });
    if (!assignment) throw new ForbiddenException('Accès refusé');

    const students = await this.studentRepo.find({
      where: { classroomId, isActive: true },
      order: { lastName: 'ASC' },
    });

    // Get progress for each student
    const result = await Promise.all(students.map(async s => {
      const progress = await this.progressRepo.find({ where: { educapStudentId: s.id } });
      const sessions = await this.sessionRepo.find({ where: { educapStudentId: s.id } });

      const avgCompletion = progress.length
        ? Math.round(progress.reduce((sum, p) => sum + Number(p.unitCompletionRate), 0) / progress.length)
        : 0;
      const totalStars = sessions.reduce((sum, s) => sum + (s.starsEarned || 0), 0);
      const totalErrors = sessions.reduce((sum, s) => sum + 0, 0); // placeholder
      const inDifficulty = avgCompletion < 40;

      return {
        id: s.id,
        firstName: s.firstName,
        lastName: s.lastName,
        grade: s.grade,
        avgCompletion,
        totalStars,
        totalSessions: sessions.length,
        inDifficulty,
        lastActive: progress.reduce((max, p) => p.lastAccessedAt > max ? p.lastAccessedAt : max, null as any),
      };
    }));

    const classAvg = result.length
      ? Math.round(result.reduce((s, r) => s + r.avgCompletion, 0) / result.length)
      : 0;

    return { classroomId, students: result, classAvg, inDifficultyCount: result.filter(r => r.inDifficulty).length };
  }

  async getStudentProgress(teacherId: number, studentId: number) {
    // Verify student belongs to one of teacher's classes
    const student = await this.studentRepo.findOne({ where: { id: studentId } });
    if (!student) throw new NotFoundException('Élève introuvable');

    const assignment = await this.assignRepo.findOne({ where: { teacherId, classroomId: student.classroomId } });
    if (!assignment) throw new ForbiddenException('Accès refusé');

    const [progress, sessions] = await Promise.all([
      this.progressRepo.find({ where: { educapStudentId: studentId } }),
      this.sessionRepo.find({ where: { educapStudentId: studentId }, order: { startedAt: 'DESC' } }),
    ]);

    return { student, progress, sessions };
  }

  // ── Homework ─────────────────────────────────────────────────
  async createHomework(teacherId: number, dto: {
    classroomId: number; subject: string; instruction: string;
    targetLessonId?: number; targetLessonTitle?: string; dueDate: string;
  }) {
    // Verify teacher owns this class
    const assignment = await this.assignRepo.findOne({ where: { teacherId, classroomId: dto.classroomId } });
    if (!assignment) throw new ForbiddenException('Vous n\'êtes pas affecté à cette classe');

    const hw = this.homeworkRepo.create({ ...dto, teacherId });
    await this.homeworkRepo.save(hw);

    // Create notifications for all students in the class
    const students = await this.studentRepo.find({ where: { classroomId: dto.classroomId, isActive: true } });
    const notifs = students.map(s => this.notifRepo.create({ homeworkId: hw.id, studentId: s.id }));
    await this.notifRepo.save(notifs);

    return hw;
  }

  async getMyHomeworks(teacherId: number) {
    return this.homeworkRepo.find({
      where: { teacherId },
      relations: ['classroom'],
      order: { dueDate: 'DESC' },
    });
  }

  async updateHomework(teacherId: number, id: number, dto: Partial<{
    subject: string; instruction: string; targetLessonId: number; targetLessonTitle: string; dueDate: string;
  }>) {
    const hw = await this.homeworkRepo.findOne({ where: { id, teacherId } });
    if (!hw) throw new NotFoundException('Devoir introuvable ou accès refusé');
    Object.assign(hw, dto);
    return this.homeworkRepo.save(hw);
  }

  async deleteHomework(teacherId: number, id: number) {
    const hw = await this.homeworkRepo.findOne({ where: { id, teacherId } });
    if (!hw) throw new NotFoundException('Devoir introuvable ou accès refusé');
    await this.homeworkRepo.remove(hw);
    return { message: 'Supprimé' };
  }

  // ── Student notifications ─────────────────────────────────────
  async getStudentNotifications(studentId: number) {
    return this.notifRepo.find({
      where: { studentId },
      relations: ['homework', 'homework.classroom'],
      order: { createdAt: 'DESC' },
    });
  }

  async markSeen(studentId: number, notifId: number) {
    const n = await this.notifRepo.findOne({ where: { id: notifId, studentId } });
    if (!n) throw new NotFoundException();
    n.seen = true;
    return this.notifRepo.save(n);
  }

  async markStarted(studentId: number, notifId: number) {
    const n = await this.notifRepo.findOne({ where: { id: notifId, studentId } });
    if (!n) throw new NotFoundException();
    n.startedAt = new Date();
    n.seen = true;
    return this.notifRepo.save(n);
  }

  // ── Lessons list for homework form ───────────────────────────
  async getLessons() {
    return this.lessonRepo.find({ select: ['id', 'title'], order: { id: 'ASC' } });
  }
}
