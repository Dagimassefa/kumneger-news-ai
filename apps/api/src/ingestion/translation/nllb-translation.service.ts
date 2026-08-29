import { Injectable, Logger } from "@nestjs/common";
import type { TranslationPipeline } from "@huggingface/transformers";
import { Translator } from "./translator.interface";
import { resolveNllbCode } from "./nllb-language-codes";

const MODEL_ID = "Xenova/nllb-200-distilled-600M";
const MAX_INPUT_CHARS = 2000;

@Injectable()
export class NllbTranslationService implements Translator {
  private readonly logger = new Logger(NllbTranslationService.name);
  private pipelinePromise: Promise<TranslationPipeline> | null = null;

  private async getPipeline(): Promise<TranslationPipeline> {
    if (!this.pipelinePromise) {
      this.pipelinePromise = import("@huggingface/transformers").then(
        ({ pipeline }) => pipeline("translation", MODEL_ID) as unknown as Promise<TranslationPipeline>
      );
    }

    return this.pipelinePromise;
  }

  async translateToEnglish(text: string, sourceLanguage: string): Promise<string> {
    if (sourceLanguage === "en" || !text.trim()) {
      return text;
    }

    try {
      const translator = await this.getPipeline();
      const truncated = text.slice(0, MAX_INPUT_CHARS);
      const output = await translator(truncated, {
        src_lang: resolveNllbCode(sourceLanguage),
        tgt_lang: resolveNllbCode("en")
      } as unknown as Parameters<TranslationPipeline>[1]);

      const [result] = Array.isArray(output) ? output : [output];
      return (result as { translation_text: string }).translation_text ?? truncated;
    } catch (error) {
      this.logger.warn(`NLLB translation failed for language "${sourceLanguage}": ${(error as Error).message}`);
      return text;
    }
  }
}
