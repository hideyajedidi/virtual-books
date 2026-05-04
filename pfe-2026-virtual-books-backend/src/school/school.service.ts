import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Teacher } from './teacher.entity';
import { Student } from './student.entity';
import { Classroom } from './classroom.entity';
import { ClassAssignment } from './class-assignment.entity';
import { generateEmail } from '../common/generate-email';

@Injectable()
export class SchoolService {
  constructor(
    @InjectRepository(Teacher)       private teacherRepo: Repository<Teacher>,
    @InjectRepository(Student)       private studentRepo: Repository<Student>,
    @InjectRepository(Classroom)     private classroomRepo: Repository<Classroom>,
    @InjectRepository(ClassAssignment) private assignmentRepo: Repository<ClassAssignment>,
  ) {}

  // ─── TEACHERS ───────────────────────────────────────────────
  async getTeachers() {
    return this.teacherRepo.find({ select: ['id','firstName','lastName','email','subjects','grades','isActive','createdAt'] });
  }

  async createTeacher(dto: { firstName: string; lastName: string; email?: string; password: string; subjects: string[]; grades: number[] }) {
    const email = dto.email || generateEmail(dto.firstName, dto.lastName);
    const exists = await this.teacherRepo.findOne({ where: { email } });
    if (exists) throw new ConflictException('Email déjà utilisé');
    const hashed = await bcrypt.hash(dto.password, 10);
    const t = this.teacherRepo.create({ ...dto, email, password: hashed });
    await this.teacherRepo.save(t);
    const { password: _, ...result } = t;
    return result;
  }

  async updateTeacher(id: number, dto: Partial<{ firstName: string; lastName: string; email: string; subjects: string[]; grades: number[]; isActive: boolean }>) {
    const t = await this.teacherRepo.findOne({ where: { id } });
    if (!t) throw new NotFoundException('Enseignant introuvable');
    Object.assign(t, dto);
    await this.teacherRepo.save(t);
    const { password: _, ...result } = t as any;
    return result;
  }

  async deleteTeacher(id: number) {
    const t = await this.teacherRepo.findOne({ where: { id } });
    if (!t) throw new NotFoundException('Enseignant introuvable');
    await this.teacherRepo.remove(t);
    return { message: 'Supprimé' };
  }

  async resetTeacherPassword(id: number, newPassword: string) {
    const t = await this.teacherRepo.findOne({ where: { id } });
    if (!t) throw new NotFoundException('Enseignant introuvable');
    t.password = await bcrypt.hash(newPassword, 10);
    await this.teacherRepo.save(t);
    return { message: 'Mot de passe réinitialisé' };
  }

  // ─── STUDENTS ───────────────────────────────────────────────
  async getStudents(grade?: number) {
    const where = grade ? { grade } : {};
    return this.studentRepo.find({ where, relations: ['parentUser', 'classroom'], order: { grade: 'ASC', lastName: 'ASC' } });
  }

  async createStudent(dto: { firstName: string; lastName: string; grade: number; parentUserId?: number; classroomId?: number; condition?: string }) {
    const s = this.studentRepo.create(dto);
    return this.studentRepo.save(s);
  }

  async updateStudent(id: number, dto: Partial<{ firstName: string; lastName: string; grade: number; parentUserId: number; classroomId: number; isActive: boolean; condition: string }>) {
    const s = await this.studentRepo.findOne({ where: { id } });
    if (!s) throw new NotFoundException('Élève introuvable');
    Object.assign(s, dto);
    return this.studentRepo.save(s);
  }

  async deleteStudent(id: number) {
    const s = await this.studentRepo.findOne({ where: { id } });
    if (!s) throw new NotFoundException('Élève introuvable');
    await this.studentRepo.remove(s);
    return { message: 'Supprimé' };
  }

  // ─── CLASSROOMS ─────────────────────────────────────────────
  async getClassrooms() {
    return this.classroomRepo.find({
      relations: ['students', 'assignments', 'assignments.teacher'],
      order: { grade: 'ASC', name: 'ASC' },
    });
  }

  async createClassroom(dto: { name: string; grade: number; schoolYear?: string }) {
    const exists = await this.classroomRepo.findOne({ where: { name: dto.name } });
    if (exists) throw new ConflictException('Classe déjà existante');
    const c = this.classroomRepo.create(dto);
    return this.classroomRepo.save(c);
  }

  async updateClassroom(id: number, dto: Partial<{ name: string; grade: number; schoolYear: string }>) {
    const c = await this.classroomRepo.findOne({ where: { id } });
    if (!c) throw new NotFoundException('Classe introuvable');
    Object.assign(c, dto);
    return this.classroomRepo.save(c);
  }

  async deleteClassroom(id: number) {
    const c = await this.classroomRepo.findOne({ where: { id } });
    if (!c) throw new NotFoundException('Classe introuvable');
    await this.classroomRepo.remove(c);
    return { message: 'Supprimée' };
  }

  // ─── ASSIGNMENTS ────────────────────────────────────────────
  async assignTeacher(dto: { teacherId: number; classroomId: number; schoolYear?: string }) {
    const teacher   = await this.teacherRepo.findOne({ where: { id: dto.teacherId } });
    const classroom = await this.classroomRepo.findOne({ where: { id: dto.classroomId } });
    if (!teacher)   throw new NotFoundException('Enseignant introuvable');
    if (!classroom) throw new NotFoundException('Classe introuvable');

    // Vérifier que le niveau de l'enseignant correspond à la classe
    if (!teacher.grades.includes(classroom.grade)) {
      throw new BadRequestException(`Cet enseignant n'enseigne pas en ${classroom.grade}ème année`);
    }

    // Vérifier qu'il n'est pas déjà affecté
    const exists = await this.assignmentRepo.findOne({ where: { teacherId: dto.teacherId, classroomId: dto.classroomId } });
    if (exists) throw new ConflictException('Affectation déjà existante');

    const a = this.assignmentRepo.create({ ...dto, schoolYear: dto.schoolYear || '2025-2026' });
    return this.assignmentRepo.save(a);
  }

  async removeAssignment(id: number) {
    const a = await this.assignmentRepo.findOne({ where: { id } });
    if (!a) throw new NotFoundException('Affectation introuvable');
    await this.assignmentRepo.remove(a);
    return { message: 'Affectation supprimée' };
  }

  async assignStudentToClass(studentId: number, classroomId: number) {
    const s = await this.studentRepo.findOne({ where: { id: studentId } });
    const c = await this.classroomRepo.findOne({ where: { id: classroomId } });
    if (!s) throw new NotFoundException('Élève introuvable');
    if (!c) throw new NotFoundException('Classe introuvable');
    if (s.grade !== c.grade) throw new BadRequestException(`L'élève est en ${s.grade}ème année, la classe est en ${c.grade}ème année`);
    s.classroomId = classroomId;
    return this.studentRepo.save(s);
  }
}
