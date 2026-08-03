import { IsBoolean, IsEnum } from "class-validator";
import { DigestFrequency } from "../enums/digest-frequency.enum";

export class UpdateDigestPreferenceDto {
  @IsBoolean()
  digestOptIn!: boolean;

  @IsEnum(DigestFrequency)
  digestFrequency!: DigestFrequency;
}
