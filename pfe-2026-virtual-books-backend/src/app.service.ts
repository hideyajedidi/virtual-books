import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello() {
    return {
      message: 'Virtual Book API is running!',
      status: 'OK',
      timestamp: new Date().toISOString(),
      endpoints: {
        books: '/books',
        chapters: '/chapters',
        pages: '/pages',
        tts: '/tts (POST)',
      },
    };
  }
}
