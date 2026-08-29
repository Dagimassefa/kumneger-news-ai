import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { GoogleTranslationService } from "./google-translation.service";
import { NllbTranslationService } from "./nllb-translation.service";
import { Translator } from "./translator.interface";

@Injectable()
export class TranslationService implements Translator {
  constructor(
    private readonly configService: ConfigService,
    private readonly nllbTranslationService: NllbTranslationService,
    private readonly googleTranslationService: GoogleTranslationService
  ) {}

  private getProvider(): Translator {
    const provider = this.configService.get<string>("TRANSLATION_PROVIDER", "nllb");
    return provider === "google" ? this.googleTranslationService : this.nllbTranslationService;
  }

  translateToEnglish(text: string, sourceLanguage: string): Promise<string> {
    return this.getProvider().translateToEnglish(text, sourceLanguage);
  }
}
