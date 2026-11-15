import { Injectable, Logger, OnModuleInit } from "@nestjs/common";
import type { FeatureExtractionPipeline } from "@huggingface/transformers";
import { CfaSandboxService } from "../cfa-sandbox.service";

const MODEL_ID = "Xenova/LaBSE";

@Injectable()
export class EmbeddingService implements OnModuleInit {
  private readonly logger = new Logger(EmbeddingService.name);
  private pipelinePromise: Promise<FeatureExtractionPipeline> | null = null;

  constructor(private readonly sandbox: CfaSandboxService) {}

  get modelId(): string {
    return this.sandbox.enabled ? this.sandbox.embeddingModel : MODEL_ID;
  }

  onModuleInit() {
    if (this.sandbox.enabled) return;
    this.logger.log(`Warming up ${MODEL_ID}...`);
    void this.getPipeline()
      .then(() => this.logger.log(`${MODEL_ID} is ready.`))
      .catch((error) => this.logger.warn(`Failed to warm up ${MODEL_ID}: ${(error as Error).message}`));
  }

  private async getPipeline(): Promise<FeatureExtractionPipeline> {
    if (!this.pipelinePromise) {
      this.pipelinePromise = import("@huggingface/transformers").then(
        ({ pipeline }) =>
          pipeline("feature-extraction", MODEL_ID) as unknown as Promise<FeatureExtractionPipeline>
      );
    }

    return this.pipelinePromise;
  }

  async embed(text: string): Promise<number[]> {
    if (this.sandbox.enabled) return this.sandbox.embed(text);
    try {
      const extractor = await this.getPipeline();
      const output = await extractor(text, { pooling: "mean", normalize: true });
      return Array.from(output.data as Float32Array);
    } catch (error) {
      this.logger.warn(`Embedding generation failed: ${(error as Error).message}`);
      return [];
    }
  }
}
