import { IsEmail, IsString, MaxLength, MinLength } from "class-validator";

export class BootstrapAdminDto {
  @IsString()
  @MaxLength(120)
  displayName!: string;

  @IsEmail()
  @MaxLength(180)
  email!: string;

  @IsString()
  @MinLength(8)
  @MaxLength(128)
  password!: string;

  @IsString()
  @MaxLength(255)
  bootstrapKey!: string;
}
