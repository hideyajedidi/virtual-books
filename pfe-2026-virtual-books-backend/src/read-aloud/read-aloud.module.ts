import { Module } from '@nestjs/common';
import { ReadAloudController } from './read-aloud.controller';
import { ReadAloudService } from './read-aloud.service';

@Module({
  controllers: [ReadAloudController],
  providers: [ReadAloudService],
})
export class ReadAloudModule {}
