import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { GoogleTranslationService } from "./google-translation.service";
import { NllbTranslationService } from "./nllb-translation.service";
import { Translator } from "./translator.interface";
import { CfaSandboxService } from "../cfa-sandbox.service";

@Injectable()
export class TranslationService implements Translator {
  constructor(
    private readonly configService: ConfigService,
    private readonly sandbox: CfaSandboxService,
    private readonly nllbTranslationService: NllbTranslationService,
    private readonly googleTranslationService: GoogleTranslationService
  ) {}

  private getProvider(): Translator {
    const provider = this.configService.get<string>("TRANSLATION_PROVIDER", this.sandbox.enabled ? "cfa" : "nllb");
    if (provider === "cfa") return this.sandbox;
    if (provider !== "google" && provider !== "nllb") throw new Error("Invalid TRANSLATION_PROVIDER");
    return provider === "google" ? this.googleTranslationService : this.nllbTranslationService;
  }

  translateToEnglish(text: string, sourceLanguage: string): Promise<string> {
    return this.getProvider().translateToEnglish(text, sourceLanguage);
  }
}
