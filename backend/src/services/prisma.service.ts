import {lifeCycleObserver, LifeCycleObserver} from '@loopback/core';
import {PrismaClient} from '@prisma/client';

@lifeCycleObserver('datasource')
export class PrismaService extends PrismaClient implements LifeCycleObserver {
  async start(): Promise<void> {
    if (process.env.DATABASE_URL) {
      try {
        await this.$connect();
      } catch (err) {
        console.warn(
          '[PrismaService] Could not connect eagerly on startup. Check DATABASE_URL:',
          (err as Error).message,
        );
      }
    }
  }

  async stop(): Promise<void> {
    await this.$disconnect();
  }
}
