import { Injectable, Logger } from "@nestjs/common";
import type { FeatureExtractionPipeline } from "@huggingface/transformers";

const MODEL_ID = "Xenova/LaBSE";

@Injectable()
export class EmbeddingService {
  private readonly logger = new Logger(EmbeddingService.name);
  private pipelinePromise: Promise<FeatureExtractionPipeline> | null = null;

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
