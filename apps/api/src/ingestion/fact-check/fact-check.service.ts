import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { FactCheckEvidenceItem, FactCheckReportEntity } from "../entities/fact-check-report.entity";
import { IngestedArticleEntity } from "../entities/ingested-article.entity";
import { FactCheckVerdict } from "../enums/fact-check-verdict.enum";
import { EmbeddingService } from "./embedding.service";
import { NliVerifierService } from "./nli-verifier.service";
import { EvidenceCandidate, RetrievalService } from "./retrieval.service";

const TRUST_TIER_WEIGHT: Record<number, number> = { 1: 1, 2: 0.7, 3: 0.4 };
const ENTAILMENT_THRESHOLD = 0.45;
const CONTRADICTION_THRESHOLD = 0.45;
const NO_EVIDENCE_SCORE = 35;

type EvidenceEvaluation = {
  candidate: EvidenceCandidate;
  stance: "supports" | "refutes" | "neutral";
  weight: number;
};

@Injectable()
export class FactCheckService {
  constructor(
    @InjectRepository(FactCheckReportEntity)
    private readonly factCheckReportRepository: Repository<FactCheckReportEntity>,
    private readonly embeddingService: EmbeddingService,
    private readonly retrievalService: RetrievalService,
    private readonly nliVerifierService: NliVerifierService
  ) {}

  async runFactCheck(articleId: string, claimArticle: IngestedArticleEntity): Promise<FactCheckReportEntity> {
    const claimText = this.buildClaimText(claimArticle);
    const evidenceCandidates = await this.retrievalService.findEvidence(
      claimArticle.embedding ?? [],
      claimArticle.id,
      claimArticle.embeddingModel ?? "Xenova/LaBSE"
    );

    if (evidenceCandidates.length === 0) {
      return this.saveReport(articleId, FactCheckVerdict.INSUFFICIENT, NO_EVIDENCE_SCORE, []);
    }

    const evaluations: EvidenceEvaluation[] = [];
    for (const candidate of evidenceCandidates) {
      const premise = this.buildClaimText(candidate.ingestedArticle);
      const nli = await this.nliVerifierService.score(premise, claimText);
      const stance = this.resolveStance(nli.entailment, nli.contradiction);
      const trustTier = candidate.ingestedArticle.source?.trustTier ?? 3;
      const weight = (TRUST_TIER_WEIGHT[trustTier] ?? 0.4) * candidate.similarity;
      evaluations.push({ candidate, stance, weight });
    }

    const { verdict, credibilityScore } = this.aggregate(evaluations);
    const evidence = evaluations.map((evaluation) => this.toEvidenceItem(evaluation));

    return this.saveReport(articleId, verdict, credibilityScore, evidence);
  }

  private buildClaimText(ingestedArticle: IngestedArticleEntity): string {
    const title = ingestedArticle.translatedTitle ?? ingestedArticle.originalTitle;
    const summary = ingestedArticle.translatedSummary ?? "";
    return summary ? `${title}. ${summary}` : title;
  }

  private resolveStance(entailment: number, contradiction: number): "supports" | "refutes" | "neutral" {
    if (entailment > contradiction && entailment >= ENTAILMENT_THRESHOLD) {
      return "supports";
    }

    if (contradiction > entailment && contradiction >= CONTRADICTION_THRESHOLD) {
      return "refutes";
    }

    return "neutral";
  }

  private aggregate(evaluations: EvidenceEvaluation[]): {
    verdict: FactCheckVerdict;
    credibilityScore: number;
  } {
    const supportWeight = evaluations
      .filter((item) => item.stance === "supports")
      .reduce((total, item) => total + item.weight, 0);
    const refuteWeight = evaluations
      .filter((item) => item.stance === "refutes")
      .reduce((total, item) => total + item.weight, 0);
    const totalWeight = evaluations.reduce((total, item) => total + item.weight, 0) || 1;

    const independentSupportOrRefuteSources = new Set(
      evaluations
        .filter((item) => item.stance !== "neutral")
        .map((item) => item.candidate.ingestedArticle.sourceId)
        .filter((sourceId): sourceId is string => Boolean(sourceId))
    ).size;

    const coverageFactor = Math.min(independentSupportOrRefuteSources / 3, 1);
    const netScore = (supportWeight - refuteWeight) / totalWeight;
    const rawScore = 50 + netScore * 50;
    const credibilityScore = Math.round(50 + (rawScore - 50) * coverageFactor);

    let verdict: FactCheckVerdict;
    if (supportWeight === 0 && refuteWeight === 0) {
      verdict = FactCheckVerdict.INSUFFICIENT;
    } else if (supportWeight > 0 && refuteWeight > 0 && Math.abs(supportWeight - refuteWeight) < 0.15 * totalWeight) {
      verdict = FactCheckVerdict.MIXED;
    } else if (supportWeight > refuteWeight) {
      verdict = FactCheckVerdict.SUPPORTED;
    } else {
      verdict = FactCheckVerdict.REFUTED;
    }

    return { verdict, credibilityScore: Math.max(0, Math.min(100, credibilityScore)) };
  }

  private toEvidenceItem(evaluation: EvidenceEvaluation): FactCheckEvidenceItem {
    const { ingestedArticle } = evaluation.candidate;
    return {
      sourceName: ingestedArticle.source?.name ?? "Unknown source",
      url: ingestedArticle.sourceUrl,
      language: ingestedArticle.originalLanguage,
      snippet: this.buildClaimText(ingestedArticle).slice(0, 220),
      stance: evaluation.stance,
      trustTier: ingestedArticle.source?.trustTier ?? 3
    };
  }

  private async saveReport(
    articleId: string,
    verdict: FactCheckVerdict,
    credibilityScore: number,
    evidence: FactCheckEvidenceItem[]
  ): Promise<FactCheckReportEntity> {
    const report = this.factCheckReportRepository.create({
      articleId,
      verdict,
      credibilityScore,
      evidence,
      modelVersion: `${this.embeddingService.modelId}+${this.nliVerifierService.modelId}/v2`
    });

    return this.factCheckReportRepository.save(report);
  }

  async embedForCorpus(text: string): Promise<number[]> {
    return this.embeddingService.embed(text);
  }

  get embeddingModel(): string {
    return this.embeddingService.modelId;
  }
}
