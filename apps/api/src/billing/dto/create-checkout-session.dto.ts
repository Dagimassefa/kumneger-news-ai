import { IsEmail, IsOptional, IsString, MaxLength, MinLength } from "class-validator";

export class CreateCheckoutSessionDto {
  @IsString()
  @MaxLength(80)
  planCode!: string;

  @IsString()
  @MaxLength(120)
  firstName!: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  lastName?: string;

  @IsEmail()
  @MaxLength(180)
  email!: string;

  @IsString()
  @MinLength(8)
  @MaxLength(72)
  password!: string;

  @IsOptional()
  @IsString()
  @MinLength(10)
  @MaxLength(20)
  phoneNumber?: string;

  @IsOptional()
  @IsString()
  @MaxLength(32)
  referralCode?: string;
}
