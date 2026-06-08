import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Konfigurasi Swagger
  const config = new DocumentBuilder()
    .setTitle('E-Wallet API Documentation')
    .setDescription('Dokumentasi lengkap untuk endpoint E-Wallet API')
    .setVersion('1.0')
    .addBearerAuth() // Opsional: Untuk mendukung autentikasi JWT nanti
    .build();
    
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
