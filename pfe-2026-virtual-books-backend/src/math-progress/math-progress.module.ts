import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MathProgress } from './math-progress.entity';
import { MathProgressService } from './math-progress.service';
import { MathProgressController } from './math-progress.controller';

@Module({
  imports: [TypeOrmModule.forFeature([MathProgress])],
  providers: [MathProgressService],
  controllers: [MathProgressController],
  exports: [MathProgressService],
})
export class MathProgressModule {}
