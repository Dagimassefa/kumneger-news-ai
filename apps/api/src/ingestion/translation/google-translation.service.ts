import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Translator } from "./translator.interface";

@Injectable()
export class GoogleTranslationService implements Translator {
  private readonly logger = new Logger(GoogleTranslationService.name);

  constructor(private readonly configService: ConfigService) {}

  async translateToEnglish(text: string, sourceLanguage: string): Promise<string> {
    if (sourceLanguage === "en" || !text.trim()) {
      return text;
    }

    const apiKey = this.configService.get<string>("GOOGLE_TRANSLATE_API_KEY");

    if (!apiKey) {
      this.logger.warn("GOOGLE_TRANSLATE_API_KEY is not set; returning original text untranslated.");
      return text;
    }

    try {
      const response = await fetch(
        `https://translation.googleapis.com/language/translate/v2?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            q: text,
            source: sourceLanguage,
            target: "en",
            format: "text"
          })
        }
      );

      if (!response.ok) {
        this.logger.warn(`Google Translate API returned HTTP ${response.status}`);
        return text;
      }

      const payload = (await response.json()) as {
        data: { translations: Array<{ translatedText: string }> };
      };

      return payload.data.translations[0]?.translatedText ?? text;
    } catch (error) {
      this.logger.warn(`Google Translate request failed: ${(error as Error).message}`);
      return text;
    }
  }
}
