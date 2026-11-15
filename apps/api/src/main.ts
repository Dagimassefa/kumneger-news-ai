import "./bootstrap-env";
import { join } from "node:path";
import { mkdirSync } from "node:fs";
import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { AppModule } from "./app.module";

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const corsOrigin = process.env.CORS_ORIGIN ?? "http://localhost:3000";

  app.enableCors({ origin: corsOrigin, credentials: true });
  const uploadsDirectory = process.env.UPLOADS_DIR || join(process.cwd(), "uploads");
  mkdirSync(uploadsDirectory, { recursive: true });
  app.useStaticAssets(uploadsDirectory, { prefix: "/uploads" });
  app.setGlobalPrefix("api");
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true
    })
  );

  await app.listen(process.env.PORT ?? 4000, "0.0.0.0");
}

void bootstrap();
