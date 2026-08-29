import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import type { PreTrainedModel, PreTrainedTokenizer } from "@huggingface/transformers";

const DEFAULT_MODEL_ID = "Xenova/nli-deberta-v3-xsmall";

export type NliScores = {
  entailment: number;
  neutral: number;
  contradiction: number;
};

function softmax(values: number[]): number[] {
  const max = Math.max(...values);
  const exps = values.map((value) => Math.exp(value - max));
  const sum = exps.reduce((total, value) => total + value, 0);
  return exps.map((value) => value / sum);
}

@Injectable()
export class NliVerifierService {
  private readonly logger = new Logger(NliVerifierService.name);
  private loadPromise: Promise<{ tokenizer: PreTrainedTokenizer; model: PreTrainedModel }> | null = null;

  constructor(private readonly configService: ConfigService) {}

  private async load() {
    if (!this.loadPromise) {
      const modelId = this.configService.get<string>("NLI_MODEL_ID", DEFAULT_MODEL_ID);
      this.loadPromise = import("@huggingface/transformers").then(
        async ({ AutoTokenizer, AutoModelForSequenceClassification }) => {
          const tokenizer = await AutoTokenizer.from_pretrained(modelId);
          const model = await AutoModelForSequenceClassification.from_pretrained(modelId);
          return { tokenizer, model };
        }
      );
    }

    return this.loadPromise;
  }

  /** Scores whether `premise` (the evidence) entails, contradicts, or is neutral toward `hypothesis` (the claim). */
  async score(premise: string, hypothesis: string): Promise<NliScores> {
    const fallback: NliScores = { entailment: 0, neutral: 1, contradiction: 0 };

    try {
      const { tokenizer, model } = await this.load();
      const inputs = await tokenizer(premise, {
        text_pair: hypothesis,
        padding: true,
        truncation: true
      });

      const output = await model(inputs);
      const logits = Array.from(output.logits.data as Float32Array);
      const probabilities = softmax(logits);
      const id2label = (model.config as unknown as { id2label: Record<number, string> }).id2label ?? {};

      const scores: NliScores = { entailment: 0, neutral: 0, contradiction: 0 };
      probabilities.forEach((probability, index) => {
        const label = (id2label[index] ?? "").toLowerCase();
        if (label.includes("entail")) {
          scores.entailment = probability;
        } else if (label.includes("contradict")) {
          scores.contradiction = probability;
        } else {
          scores.neutral += probability;
        }
      });

      return scores;
    } catch (error) {
      this.logger.warn(`NLI scoring failed: ${(error as Error).message}`);
      return fallback;
    }
  }
}
