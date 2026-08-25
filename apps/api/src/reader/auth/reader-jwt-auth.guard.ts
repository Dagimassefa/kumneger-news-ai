import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { ConfigService } from "@nestjs/config";
import type { AuthenticatedReader } from "./types/authenticated-reader.type";

@Injectable()
export class ReaderJwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService
  ) {}

  async canActivate(context: ExecutionContext) {
    const request = context
      .switchToHttp()
      .getRequest<{ headers: Record<string, string | undefined>; reader?: AuthenticatedReader }>();
    const token = this.extractToken(request.headers.authorization);

    if (!token) {
      throw new UnauthorizedException("Reader authentication token is required.");
    }

    const payload = await this.verifyReaderToken(this.jwtService, this.configService, token);

    if (!payload) {
      throw new UnauthorizedException("Reader authentication token is invalid or expired.");
    }

    request.reader = payload;
    return true;
  }

  private async verifyReaderToken(
    jwtService: JwtService,
    configService: ConfigService,
    token: string
  ) {
    try {
      const payload = await jwtService.verifyAsync<AuthenticatedReader>(token, {
        secret: configService.getOrThrow<string>("JWT_SECRET")
      });

      return payload.scope === "reader" ? payload : null;
    } catch {
      return null;
    }
  }

  private extractToken(authorization?: string) {
    if (!authorization) {
      return null;
    }

    const [type, token] = authorization.split(" ");
    return type === "Bearer" && token ? token : null;
  }
}
