import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Validation globale des DTOs
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Supprime les propriétés non définies dans les DTOs
      forbidNonWhitelisted: true, // Rejette les requêtes avec propriétés non autorisées
      transform: true, // Transforme automatiquement les types (string -> number, etc.)
    }),
  );

  // Configuration CORS
  app.enableCors({
    origin: 'http://localhost:3000', // URL du frontend React
    credentials: true,
  });

  // Préfixe global pour toutes les routes
  app.setGlobalPrefix('api');

  const port = process.env.PORT || 3001;
  await app.listen(port);

  console.log(`🚀 Application démarrée sur http://localhost:${port}/api`);
}

bootstrap();