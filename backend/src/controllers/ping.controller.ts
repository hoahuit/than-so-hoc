import {inject} from '@loopback/core';
import {get, response, ResponseObject} from '@loopback/rest';
import {PrismaService} from '../services/prisma.service';

const PING_RESPONSE: ResponseObject = {
  description: 'Ping Response',
  content: {
    'application/json': {
      schema: {
        type: 'object',
        properties: {
          greeting: {type: 'string'},
          date: {type: 'string'},
          database: {type: 'string'},
        },
      },
    },
  },
};

export class PingController {
  constructor(
    @inject('services.PrismaService')
    private prisma: PrismaService,
  ) {}

  @get('/ping')
  @response(200, PING_RESPONSE)
  async ping(): Promise<object> {
    let database = 'disconnected';
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      database = 'connected';
    } catch {
      database = 'unavailable';
    }

    return {
      greeting: 'Kami no Sū LoopBack 4 + Prisma API is running',
      date: new Date().toISOString(),
      database,
    };
  }
}
