const { test } = require("node:test");
const assert = require("node:assert/strict");
require("reflect-metadata");
const { ConfigService } = require("@nestjs/config");
const { CfaSandboxService } = require("../dist/ingestion/cfa-sandbox.service");
const { EmbeddingService } = require("../dist/ingestion/fact-check/embedding.service");
const { NliVerifierService } = require("../dist/ingestion/fact-check/nli-verifier.service");
const { NllbTranslationService } = require("../dist/ingestion/translation/nllb-translation.service");
const { RetrievalService } = require("../dist/ingestion/fact-check/retrieval.service");

test("Sandbox requests authenticate server-side and reject malformed or failed responses", async (t) => {
  const calls = [];
  let payload;
  let status = 200;
  t.mock.method(globalThis, "fetch", async (url, options) => {
    calls.push({ url, options, body: JSON.parse(options.body) });
    return { ok: status === 200, status, json: async () => payload };
  });
  const service = new CfaSandboxService(new ConfigService({ CFA_API_KEY: "test-private-key" }));
  payload = { data: [{ embedding: [0.3, 0.4] }] };
  assert.deepEqual(await service.embed("News text"), [0.3, 0.4]);
  assert.equal(calls[0].options.headers.Authorization, "Bearer test-private-key");
  assert.equal(calls[0].body.model, "bedrock-amazon-titan-embed-text-v2-0");
  assert.ok(calls[0].options.signal instanceof AbortSignal);
  assert.equal(await service.translateToEnglish("Unchanged", "en"), "Unchanged");
  assert.equal(calls.length, 1);
  payload = { choices: [{ message: { content: "Translated news" } }] };
  assert.equal(await service.translateToEnglish("Source text", "am"), "Translated news");
  payload = { choices: [{ message: { content: '{"entailment":0.8,"neutral":0.2,"contradiction":0}' } }] };
  assert.equal((await service.score("Evidence", "Claim")).entailment, 0.8);
  payload = { choices: [{ message: { content: '{"entailment":1,"neutral":1,"contradiction":0}' } }] };
  await assert.rejects(service.score("Evidence", "Claim"), /invalid evidence scores/);
  payload = { data: [{ embedding: [0, 0] }] };
  await assert.rejects(service.embed("News"), /invalid embedding/);
  payload = { choices: [] };
  await assert.rejects(service.translateToEnglish("Text", "am"), /empty text/);
  for (status of [401, 429, 500]) {
    await assert.rejects(service.embed("News"), (error) =>
      error.message.includes(`HTTP ${status}`) && !error.message.includes("test-private-key"));
  }
});

test("Sandbox startup skips all three local model loaders", () => {
  const config = new ConfigService({ AI_PROVIDER: "cfa", TRANSLATION_PROVIDER: "cfa" });
  const sandbox = new CfaSandboxService(config);
  const embedding = new EmbeddingService(sandbox);
  const nli = new NliVerifierService(config, sandbox);
  const translation = new NllbTranslationService(config);
  embedding.onModuleInit();
  nli.onModuleInit();
  translation.onModuleInit();
  assert.equal(embedding.pipelinePromise, null);
  assert.equal(nli.loadPromise, null);
  assert.equal(translation.pipelinePromise, null);
});

test("retrieval excludes other embedding models even when dimensions match", async () => {
  const repository = { find: async () => [
    { id: "old", embedding: [1, 0], embeddingModel: null },
    { id: "new", embedding: [1, 0], embeddingModel: "titan" },
    { id: "wrong-size", embedding: [1, 0, 0], embeddingModel: "titan" },
    { id: "self", embedding: [1, 0], embeddingModel: "titan" }
  ] };
  const retrieval = new RetrievalService(repository);
  const evidence = await retrieval.findEvidence([1, 0], "self", "titan");
  assert.deepEqual(evidence.map((item) => item.ingestedArticle.id), ["new"]);
  const legacy = await retrieval.findEvidence([1, 0], "self", "Xenova/LaBSE");
  assert.deepEqual(legacy.map((item) => item.ingestedArticle.id), ["old"]);
});
