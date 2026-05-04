import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Student } from '../school/student.entity';
import { Book } from '../books/book.entity';
import { CurriculumProgress } from '../progress/curriculum-progress.entity';
import { LearningSession } from '../sessions/learning-session.entity';
import { HomeworkNotification } from '../teacher/homework-notification.entity';

@Injectable()
export class ChildService {
  constructor(
    @InjectRepository(Student)           private studentRepo: Repository<Student>,
    @InjectRepository(Book)              private bookRepo: Repository<Book>,
    @InjectRepository(CurriculumProgress) private progressRepo: Repository<CurriculumProgress>,
    @InjectRepository(LearningSession)   private sessionRepo: Repository<LearningSession>,
    @InjectRepository(HomeworkNotification) private notifRepo: Repository<HomeworkNotification>,
  ) {}

  private async verifyAccess(studentId: number, parentUserId: number) {
    const student = await this.studentRepo.findOne({ where: { id: studentId } });
    if (!student) throw new NotFoundException('Élève introuvable');
    if (student.parentUserId !== parentUserId) throw new ForbiddenException('Accès refusé');
    return student;
  }

  // GET /child/:id/books — livres filtrés par niveau
  async getBooks(studentId: number, parentUserId: number) {
    const student = await this.verifyAccess(studentId, parentUserId);
    const books = await this.bookRepo.find({ where: { grade: student.grade }, order: { title: 'ASC' } });

    const progress = await this.progressRepo.find({ where: { educapStudentId: studentId } });
    const sessions = await this.sessionRepo.find({
      where: { educapStudentId: studentId },
      order: { startedAt: 'DESC' }
    });

    return books.map(b => {
      // Match progress rows whose unitTitle starts with the book slug prefix saved by frontend
      const bookProgress = progress.filter(p =>
        p.unitTitle?.startsWith(`[${b.slug}]`) || p.unitTitle?.startsWith(`[${b.title}]`)
      );
      const avgCompletion = bookProgress.length
        ? Math.round(bookProgress.reduce((s, p) => s + Number(p.unitCompletionRate), 0) / bookProgress.length)
        : 0;
      const lastSession = sessions.find(s =>
        s.unitTitle?.startsWith(`[${b.slug}]`) || s.unitTitle?.startsWith(`[${b.title}]`)
      );
      return {
        ...b,
        completionRate: avgCompletion,
        lastLesson: lastSession?.lessonTitle || null,
      };
    });
  }

  // GET /child/:id/dashboard
  async getDashboard(studentId: number, parentUserId: number) {
    const student = await this.verifyAccess(studentId, parentUserId);

    const [progress, sessions, notifs] = await Promise.all([
      this.progressRepo.find({ where: { educapStudentId: studentId } }),
      this.sessionRepo.find({ where: { educapStudentId: studentId }, order: { startedAt: 'DESC' }, take: 5 }),
      this.notifRepo.find({ where: { studentId }, relations: ['homework', 'homework.classroom'] }),
    ]);

    const totalStars   = sessions.reduce((s, x) => s + (x.starsEarned || 0), 0);
    const totalLessons = progress.reduce((s, p) => s + (p.lessonsCompleted || 0), 0);
    const avgCompletion = progress.length
      ? Math.round(progress.reduce((s, p) => s + Number(p.unitCompletionRate), 0) / progress.length)
      : 0;
    const unseenHomeworks = notifs.filter(n => !n.seen && new Date(n.homework?.dueDate) >= new Date()).length;
    const lastSession = sessions[0] || null;

    return {
      student: { id: student.id, firstName: student.firstName, lastName: student.lastName, grade: student.grade },
      stats: { totalStars, totalLessons, avgCompletion, unseenHomeworks },
      recentSessions: sessions,
      lastLesson: lastSession ? { title: lastSession.lessonTitle, unit: lastSession.unitTitle } : null,
    };
  }

  // GET /child/:id/homeworks
  async getHomeworks(studentId: number, parentUserId: number) {
    await this.verifyAccess(studentId, parentUserId);
    const notifs = await this.notifRepo.find({
      where: { studentId },
      relations: ['homework', 'homework.classroom'],
      order: { createdAt: 'DESC' },
    });

    const today = new Date(); today.setHours(0, 0, 0, 0);
    return notifs.map(n => {
      const due = new Date(n.homework?.dueDate);
      const daysLeft = Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      const status = daysLeft < 0 ? 'expired' : daysLeft <= 1 ? 'urgent' : daysLeft <= 3 ? 'soon' : 'ok';
      return { ...n, daysLeft, status };
    });
  }

  // PATCH /child/:id/homeworks/:hwId/seen
  async markSeen(studentId: number, parentUserId: number, homeworkId: number) {
    await this.verifyAccess(studentId, parentUserId);
    const notif = await this.notifRepo.findOne({ where: { studentId, homeworkId } });
    if (!notif) throw new NotFoundException();
    notif.seen = true;
    return this.notifRepo.save(notif);
  }

  // PATCH /child/:id/homeworks/:hwId/start
  async markStarted(studentId: number, parentUserId: number, homeworkId: number) {
    await this.verifyAccess(studentId, parentUserId);
    const notif = await this.notifRepo.findOne({ where: { studentId, homeworkId } });
    if (!notif) throw new NotFoundException();
    notif.seen = true;
    notif.startedAt = new Date();
    return this.notifRepo.save(notif);
  }

  // GET /child/:id/progress
  async getProgress(studentId: number, parentUserId: number) {
    await this.verifyAccess(studentId, parentUserId);
    const rows = await this.progressRepo.find({ where: { educapStudentId: studentId } });
    // Nettoyer le préfixe [slug] du unitTitle pour l'affichage
    return rows.map(r => ({
      ...r,
      unitTitle: r.unitTitle?.replace(/^\[[^\]]+\]\s*/, '') || r.unitTitle,
    }));
  }
}
