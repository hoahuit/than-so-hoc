import 'dotenv/config';
import {ApplicationConfig, ThanSoHocBackendApplication} from './application';

export * from './application';

export async function main(options: ApplicationConfig = {}) {
  const app = new ThanSoHocBackendApplication(options);
  await app.boot();
  await app.start();

  const url = app.restServer.url;
  console.log(`Server is running at ${url}`);
  console.log(`Swagger Explorer: ${url}/explorer`);

  return app;
}

if (require.main === module) {
  const port = Number(process.env.PORT ?? 3001);
  const host = process.env.HOST ?? '0.0.0.0';
  const corsOrigin = process.env.CORS_ORIGIN ?? '*';

  const config: ApplicationConfig = {
    rest: {
      port,
      host,
      gracePeriodForClose: 5000,
      openApiSpec: {
        setServersFromRequest: true,
      },
      cors: {
        origin: corsOrigin === '*' ? '*' : corsOrigin.split(','),
        methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
        preflightContinue: false,
        optionsSuccessStatus: 204,
        credentials: true,
      },
    },
  };

  main(config).catch((err) => {
    console.error('Cannot start the application.', err);
    process.exit(1);
  });
}
