import { Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { verifyPassword } from "../../auth/utils/password.util";
import { ReaderAccountEntity } from "../entities/reader-account.entity";
import { ReaderLoginDto } from "./dto/reader-login.dto";
import type { AuthenticatedReader } from "./types/authenticated-reader.type";

@Injectable()
export class ReaderAuthService {
  constructor(
    @InjectRepository(ReaderAccountEntity)
    private readonly readerAccountRepository: Repository<ReaderAccountEntity>,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService
  ) {}

  async login(dto: ReaderLoginDto) {
    const account = await this.readerAccountRepository.findOne({
      where: { email: dto.email.toLowerCase() }
    });

    if (!account || !verifyPassword(dto.password, account.passwordHash)) {
      throw new UnauthorizedException("Email or password is incorrect.");
    }

    account.lastLoginAt = new Date();
    const savedAccount = await this.readerAccountRepository.save(account);

    const accessToken = await this.jwtService.signAsync(
      { sub: savedAccount.id, email: savedAccount.email, scope: "reader" },
      {
        secret: this.configService.getOrThrow<string>("JWT_SECRET"),
        expiresIn: "30d"
      }
    );

    return {
      message: "Login successful.",
      accessToken,
      account: this.serialize(savedAccount)
    };
  }

  async getProfile(accountId: string) {
    const account = await this.readerAccountRepository.findOne({ where: { id: accountId } });

    if (!account) {
      throw new UnauthorizedException("Reader account not found.");
    }

    return this.serialize(account);
  }

  async resolveOptionalEmail(authorization?: string): Promise<string | null> {
    const token = this.extractToken(authorization);

    if (!token) {
      return null;
    }

    try {
      const payload = await this.jwtService.verifyAsync<AuthenticatedReader>(token, {
        secret: this.configService.getOrThrow<string>("JWT_SECRET")
      });

      return payload.scope === "reader" ? payload.email : null;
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

  private serialize(account: ReaderAccountEntity) {
    return {
      id: account.id,
      email: account.email,
      displayName: account.displayName,
      lastLoginAt: account.lastLoginAt,
      createdAt: account.createdAt
    };
  }
}
