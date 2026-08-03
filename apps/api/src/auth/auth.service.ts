import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  UnauthorizedException
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { BootstrapAdminDto } from "./dto/bootstrap-admin.dto";
import { LoginDto } from "./dto/login.dto";
import { RegisterDto } from "./dto/register.dto";
import { EditorialUserEntity } from "./entities/editorial-user.entity";
import { EditorialRole } from "./enums/editorial-role.enum";
import { hashPassword, verifyPassword } from "./utils/password.util";

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(EditorialUserEntity)
    private readonly editorialUserRepository: Repository<EditorialUserEntity>,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService
  ) {}

  async register(dto: RegisterDto) {
    const existingUser = await this.editorialUserRepository.findOne({
      where: { email: dto.email.toLowerCase() }
    });

    if (existingUser) {
      throw new BadRequestException("An editorial account with this email already exists.");
    }

    const user = this.editorialUserRepository.create({
      displayName: dto.displayName,
      email: dto.email.toLowerCase(),
      passwordHash: hashPassword(dto.password),
      role: EditorialRole.WRITER,
      isActive: true
    });

    const savedUser = await this.editorialUserRepository.save(user);
    return this.buildAuthResponse(savedUser, "Editorial writer account created.");
  }

  async bootstrapAdmin(dto: BootstrapAdminDto) {
    const expectedKey = this.configService.get<string>("EDITORIAL_BOOTSTRAP_KEY");

    if (!expectedKey || dto.bootstrapKey !== expectedKey) {
      throw new ForbiddenException("Bootstrap key is invalid.");
    }

    const existingAdmin = await this.editorialUserRepository.findOne({
      where: { role: EditorialRole.ADMIN }
    });

    if (existingAdmin) {
      throw new BadRequestException("An admin account already exists.");
    }

    const existingUser = await this.editorialUserRepository.findOne({
      where: { email: dto.email.toLowerCase() }
    });

    if (existingUser) {
      throw new BadRequestException("An editorial account with this email already exists.");
    }

    const admin = this.editorialUserRepository.create({
      displayName: dto.displayName,
      email: dto.email.toLowerCase(),
      passwordHash: hashPassword(dto.password),
      role: EditorialRole.ADMIN,
      isActive: true
    });

    const savedAdmin = await this.editorialUserRepository.save(admin);
    return this.buildAuthResponse(savedAdmin, "Editorial admin account created.");
  }

  async login(dto: LoginDto) {
    const user = await this.editorialUserRepository.findOne({
      where: { email: dto.email.toLowerCase() }
    });

    if (!user || !verifyPassword(dto.password, user.passwordHash)) {
      throw new UnauthorizedException("Email or password is incorrect.");
    }

    if (!user.isActive) {
      throw new ForbiddenException("This editorial account has been disabled.");
    }

    user.lastLoginAt = new Date();
    const savedUser = await this.editorialUserRepository.save(user);
    return this.buildAuthResponse(savedUser, "Login successful.");
  }

  async getProfile(userId: string) {
    const user = await this.editorialUserRepository.findOne({ where: { id: userId } });

    if (!user) {
      throw new UnauthorizedException("Editorial user not found.");
    }

    return this.serializeUser(user);
  }

  private async buildAuthResponse(user: EditorialUserEntity, message: string) {
    const payload = {
      sub: user.id,
      email: user.email,
      displayName: user.displayName,
      role: user.role
    };

    const accessToken = await this.jwtService.signAsync(payload, {
      secret: this.configService.getOrThrow<string>("JWT_SECRET"),
      expiresIn: "12h"
    });

    return {
      message,
      accessToken,
      user: this.serializeUser(user)
    };
  }

  private serializeUser(user: EditorialUserEntity) {
    return {
      id: user.id,
      displayName: user.displayName,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      lastLoginAt: user.lastLoginAt,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };
  }
}
