import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { User, UserRole } from './user.entity';
import { Student } from '../school/student.entity';
import { Teacher } from '../school/teacher.entity';
import { generateEmail } from '../common/generate-email';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepo: Repository<User>,
    @InjectRepository(Student)
    private studentRepo: Repository<Student>,
    @InjectRepository(Teacher)
    private teacherRepo: Repository<Teacher>,
    private jwtService: JwtService,
  ) {}

  async login(email: string, password: string) {
    console.log(`[AuthService] Attempting login for email: ${email}`);

    // Chercher d'abord dans teachers (pour éviter le conflit d'ID si un enseignant est aussi dans la table users)
    const teacher = await this.teacherRepo.findOne({ where: { email } });
    if (teacher) {
      console.log(`[AuthService] Teacher found: ${teacher.email} (Active: ${teacher.isActive})`);
      if (!teacher.isActive) {
        console.warn(`[AuthService] Login failed: Teacher ${email} is inactive`);
        throw new UnauthorizedException('Identifiants invalides');
      }
      const valid = await bcrypt.compare(password, teacher.password);
      if (!valid) {
        console.warn(`[AuthService] Login failed: Wrong password for teacher ${email}`);
        throw new UnauthorizedException('Identifiants invalides');
      }
      const payload = { 
        sub: teacher.id, 
        email: teacher.email, 
        role: 'enseignant', 
        name: teacher.displayName || `${teacher.firstName} ${teacher.lastName}` 
      };
      console.log(`[AuthService] Login success for teacher ${email}`);
      return {
        access_token: this.jwtService.sign(payload),
        user: { 
          id: teacher.id, 
          name: teacher.displayName || `${teacher.firstName} ${teacher.lastName}`, 
          email: teacher.email, 
          role: 'enseignant', 
          childStudentId: null 
        },
      };
    }

    // Chercher ensuite dans users
    const user = await this.userRepo.findOne({ where: { email } });
    if (user) {
      console.log(`[AuthService] User found: ${user.email} (Active: ${user.isActive})`);
      if (!user.isActive) {
        console.warn(`[AuthService] Login failed: User ${email} is inactive`);
        throw new UnauthorizedException('Identifiants invalides');
      }
      const valid = await bcrypt.compare(password, user.password);
      if (!valid) {
        console.warn(`[AuthService] Login failed: Wrong password for user ${email}`);
        throw new UnauthorizedException('Identifiants invalides');
      }
      const payload = { sub: user.id, email: user.email, role: user.role, name: user.name };
      console.log(`[AuthService] Login success for user ${email}`);
      return {
        access_token: this.jwtService.sign(payload),
        user: { id: user.id, name: user.name, email: user.email, role: user.role, childStudentId: user.childStudentId },
      };
    }

    console.warn(`[AuthService] Login failed: No user or teacher found with email ${email}`);
    throw new UnauthorizedException('Identifiants invalides');
  }

  async register(dto: {
    email?: string;
    password: string;
    name: string;
    role: UserRole;
    childStudentId?: number;
    // pour les parents : liste d'enfants à créer/lier
    children?: Array<{ firstName: string; lastName: string; grade: number }>;
  }) {
    const parts = dto.name.trim().split(/\s+/);
    const email = dto.email || generateEmail(parts[0] || dto.name, parts.slice(1).join(' ') || 'user');
    const exists = await this.userRepo.findOne({ where: { email } });
    if (exists) throw new ConflictException('Email déjà utilisé');
    const hashed = await bcrypt.hash(dto.password, 10);
    const { children, ...userDto } = dto;
    const user = this.userRepo.create({ ...userDto, email, password: hashed });
    await this.userRepo.save(user);

    // Si parent avec enfants à créer
    if (dto.role === UserRole.PARENT && children && children.length > 0) {
      for (let i = 0; i < children.length; i++) {
        const child = children[i];
        const student = this.studentRepo.create({
          firstName: child.firstName,
          lastName: child.lastName,
          grade: child.grade,
          parentUserId: user.id,
        });
        const saved = await this.studentRepo.save(student);
        // Le premier enfant devient childStudentId pour la compatibilité
        if (i === 0) {
          user.childStudentId = saved.id;
          await this.userRepo.save(user);
        }
      }
    }

    return { message: 'Compte créé avec succès', email };
  }

  async findAll() {
    return this.userRepo.find({ select: ['id', 'name', 'email', 'role', 'isActive', 'createdAt', 'childStudentId'] });
  }

  async toggleActive(id: number) {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) throw new UnauthorizedException('Utilisateur introuvable');
    user.isActive = !user.isActive;
    await this.userRepo.save(user);
    return { id: user.id, isActive: user.isActive };
  }

  async resetPassword(id: number, newPassword: string) {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) throw new UnauthorizedException('Utilisateur introuvable');
    user.password = await bcrypt.hash(newPassword, 10);
    await this.userRepo.save(user);
    return { message: 'Mot de passe réinitialisé' };
  }
}
