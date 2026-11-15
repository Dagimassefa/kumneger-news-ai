import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { IsNull, Not, Repository } from "typeorm";
import { IngestedArticleEntity } from "../entities/ingested-article.entity";
import { TranslationStatus } from "../enums/translation-status.enum";
import { cosineSimilarity } from "./cosine-similarity.util";

export type EvidenceCandidate = {
  ingestedArticle: IngestedArticleEntity;
  similarity: number;
};

const TOP_K = 5;
const MIN_SIMILARITY = 0.55;

@Injectable()
export class RetrievalService {
  constructor(
    @InjectRepository(IngestedArticleEntity)
    private readonly ingestedArticleRepository: Repository<IngestedArticleEntity>
  ) {}

  async findEvidence(
    embedding: number[],
    excludeIngestedArticleId: string,
    embeddingModel: string
  ): Promise<EvidenceCandidate[]> {
    if (embedding.length === 0) {
      return [];
    }

    const corpus = await this.ingestedArticleRepository.find({
      where: {
        translationStatus: Not(TranslationStatus.FAILED),
        embedding: Not(IsNull())
      },
      relations: { source: true },
      take: 500,
      order: { fetchedAt: "DESC" }
    });

    return corpus
      .filter((item) => item.id !== excludeIngestedArticleId && item.embedding && item.embedding.length > 0)
      .filter((item) => (item.embeddingModel ?? "Xenova/LaBSE") === embeddingModel && item.embedding?.length === embedding.length)
      .map((item) => ({
        ingestedArticle: item,
        similarity: cosineSimilarity(embedding, item.embedding as number[])
      }))
      .filter((candidate) => candidate.similarity >= MIN_SIMILARITY)
      .sort((left, right) => right.similarity - left.similarity)
      .slice(0, TOP_K);
  }
}
