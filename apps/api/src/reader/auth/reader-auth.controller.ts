import { Body, Controller, Get, Post, UseGuards } from "@nestjs/common";
import { CurrentReader } from "./decorators/current-reader.decorator";
import { ReaderLoginDto } from "./dto/reader-login.dto";
import { ReaderAuthService } from "./reader-auth.service";
import { ReaderJwtAuthGuard } from "./reader-jwt-auth.guard";
import type { AuthenticatedReader } from "./types/authenticated-reader.type";

@Controller("reader/auth")
export class ReaderAuthController {
  constructor(private readonly readerAuthService: ReaderAuthService) {}

  @Post("login")
  login(@Body() dto: ReaderLoginDto) {
    return this.readerAuthService.login(dto);
  }

  @UseGuards(ReaderJwtAuthGuard)
  @Get("me")
  getProfile(@CurrentReader() reader: AuthenticatedReader) {
    return this.readerAuthService.getProfile(reader.sub);
  }
}
