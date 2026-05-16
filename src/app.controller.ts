import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  @Get('health')
  health() {
    return {
      status: 'ok',
      service: 'tapflow-backend',
      network: process.env.STELLAR_NETWORK ?? 'unset',
    };
  }
}
