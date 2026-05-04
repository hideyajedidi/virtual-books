import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ContentBlock } from './content-block.entity';
import { ContentBlocksController } from './content-blocks.controller';
import { ContentBlocksService } from './content-blocks.service';

@Module({
  imports: [TypeOrmModule.forFeature([ContentBlock])],
  controllers: [ContentBlocksController],
  providers: [ContentBlocksService],
  exports: [ContentBlocksService],
})
export class ContentBlocksModule {}
