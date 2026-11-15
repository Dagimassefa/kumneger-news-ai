import { Injectable, Logger, OnModuleInit } from "@nestjs/common";
import type { TranslationPipeline } from "@huggingface/transformers";
import { Translator } from "./translator.interface";
import { resolveNllbCode } from "./nllb-language-codes";
import { ConfigService } from "@nestjs/config";

const MODEL_ID = "Xenova/nllb-200-distilled-600M";
const MAX_INPUT_CHARS = 2000;

@Injectable()
export class NllbTranslationService implements Translator, OnModuleInit {
  private readonly logger = new Logger(NllbTranslationService.name);
  private pipelinePromise: Promise<TranslationPipeline> | null = null;

  constructor(private readonly config: ConfigService) {}

  onModuleInit() {
    const provider = this.config.get<string>("TRANSLATION_PROVIDER",
      this.config.get<string>("AI_PROVIDER", "cfa") === "cfa" ? "cfa" : "nllb");
    if (provider !== "nllb") return;
    this.logger.log(`Warming up ${MODEL_ID}...`);
    void this.getPipeline()
      .then(() => this.logger.log(`${MODEL_ID} is ready.`))
      .catch((error) => this.logger.warn(`Failed to warm up ${MODEL_ID}: ${(error as Error).message}`));
  }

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
