# Kumneger Media: Scraping, Translation, Summaries, and Credibility Scoring

**CfA Sandbox update:** The default provider is now CfA, using Nova Lite for
translation/evidence scoring and Titan for embeddings. See [current setup and
deployment](docs/DEPLOYMENT.md). Local model details and fallback behavior below
describe legacy mode; Sandbox errors propagate and never trigger local downloads.

This guide explains the automated news pipeline implemented in this repository. It follows the code in `apps/api/src/ingestion`, including its defaults, formulas, failure behavior, and current limitations.

## 1. What the pipeline does

The platform collects headlines and excerpts from configured news sources, translates non-English text into English, creates CMS drafts, and compares each new item with previously collected items. It then publishes sufficiently supported stories automatically or leaves them in the editorial review queue.

There are three AI tasks in the current implementation:

| Task | Default model | Purpose |
| --- | --- | --- |
| Translation | `Xenova/nllb-200-distilled-600M` | Convert source text to English |
| Embedding | `Xenova/LaBSE` | Represent the meaning of text as a numeric vector |
| Natural language inference (NLI) | `Xenova/nli-deberta-v3-xsmall` | Classify evidence as supporting, contradicting, or neutral toward a claim |

**There is no separate AI summarization model in this implementation.** The field called `translatedSummary` contains the translated source excerpt. The CMS summary is a shortened copy of that text.

**The credibility score is not a calibrated probability of truth.** A score of 80 means the application's scoring formula produced 80/100; it does not establish an 80% chance that the story is factually correct.

## 2. Complete workflow

```mermaid
flowchart TD
    A[Scheduled run or editorial scrape action] --> B[Read configured sources]
    B --> C[Fetch RSS feed or HTML listing]
    C --> D[Extract up to 15 items per source]
    D --> E{Source URL already stored?}
    E -->|Yes| F[Skip duplicate]
    E -->|No| G[Translate title and excerpt if needed]
    G --> H[Build claim text and create embedding]
    H --> I[Save ingestion record and CMS draft]
    I --> J[Find similar items in stored corpus]
    J --> K[Classify evidence with NLI]
    K --> L[Combine trust, similarity, stance, and source coverage]
    L --> M{Supported verdict and score meets threshold?}
    M -->|Yes| N[Publish automatically]
    M -->|No| O[Leave draft in review queue]
```

Sources and their articles are processed sequentially. A story processed later can use a story processed earlier as evidence. The pipeline does not first collect every source and then score everything in a separate pass.

## 3. Configuring news sources

Each source is stored in `news_sources`.

| Field | Meaning |
| --- | --- |
| `name` | Human-readable source name |
| `url` | RSS feed URL or HTML listing URL |
| `type` | `rss` or `html` |
| `language` | Configured language code, such as `en`, `am`, or `fr` |
| `trustTier` | Editorially assigned tier: 1, 2, or 3; defaults to 2 |
| `htmlSelectors` | CSS selectors used by the HTML adapter |
| `active` | Whether the source participates in an all-sources run |
| `lastFetchedAt` | Time the adapter run completed, including runs that returned no items |

When the source table is empty, startup seeds the starter list from `seed/starter-sources.ts`.

An all-sources run selects only active sources. A manual run by source ID loads that source directly without checking its `active` flag.

Trust tiers are configured by people; the AI does not calculate them.

## 4. How scraping works

### 4.1 RSS feeds

`sources/rss-source.adapter.ts` uses `rss-parser` with a 15-second timeout.

It takes the first 15 feed items, skips items missing a title or link, and extracts:

```text
sourceUrl   = item.link
title       = item.title
excerpt     = contentSnippet, otherwise content, otherwise summary, otherwise null
publishedAt = parsed isoDate, otherwise null
```

The excerpt is provided by the publisher's feed. It might be a short description or a longer content field. The adapter does not open every linked article to extract its complete body.

The first 15 items are taken in feed order; the code does not sort the feed itself by publication date. Invalid items inside those first 15 are skipped without filling their places from later entries.

### 4.2 HTML pages

`sources/html-source.adapter.ts` fetches the configured page and parses its returned HTML using Cheerio. It sends a `KumnegerMediaBot/1.0` user agent and uses a 15-second abort timeout for the fetch.

Selectors tell the adapter where each article card and its fields live. For example:

```json
{
  "itemSelector": ".news-card",
  "titleSelector": "h2",
  "linkSelector": "a.story-link",
  "linkAttribute": "href",
  "excerptSelector": ".description",
  "dateSelector": "time"
}
```

These selectors are illustrative; they must match the actual source page.

The adapter:

1. Selects the first 15 matching article containers.
2. Extracts the first matching title and link inside each container.
3. Extracts optional excerpt text.
4. Resolves relative links against the configured page URL.
5. Reads the date from `datetime`, then `content`, then visible date text.
6. Stores a null date if the date is missing or cannot be parsed.

This is HTTP fetching and HTML parsing, without a browser executing the source site's JavaScript. Content that exists only after client-side rendering may therefore be absent.

### 4.3 Duplicate detection

Before processing an item, the service checks whether its exact `sourceUrl` already exists in `ingested_articles`. The database also declares that URL unique.

A SHA-256 hash of `sourceUrl + ":" + title` is stored as `contentHash`, but the current ingestion loop does not use that hash for duplicate detection.

Consequences:

- The same URL is skipped even if its headline or content later changes.
- Different URLs containing identical reporting can both be ingested.
- URL tracking parameters can make otherwise equivalent URLs appear different.
- There is no content-level duplicate merging or URL canonicalization step here.

## 5. How translation works

### 5.1 Deciding whether to translate

The source's configured language controls translation:

```text
needsTranslation = source.language !== "en"
```

There is no automatic language detector in this path. For non-English sources, the title and excerpt are translated separately. For English sources, they are copied as supplied.

### 5.2 Default local translation

The default provider is NLLB, accessed through `@huggingface/transformers`.

For each nonempty input, the service:

1. Loads or reuses the cached translation pipeline.
2. Takes the first 2,000 JavaScript string characters of the input.
3. Maps the configured source language to an NLLB language code.
4. Requests English output.
5. Returns the model's `translation_text`.

Long inputs are truncated, not split into chunks and translated in full. The limit applies separately to each title or excerpt translation call.

| Source code | NLLB code |
| --- | --- |
| `en` | `eng_Latn` |
| `am` | `amh_Ethi` |
| `fr` | `fra_Latn` |
| `es` | `spa_Latn` |
| `ar` | `arb_Arab` |
| `sw` | `swh_Latn` |
| `om` | `gaz_Latn` |
| `ti` | `tir_Ethi` |

Unknown language codes currently fall back to `eng_Latn`; this is a mapping fallback, not language detection.

### 5.3 Optional Google provider

```env
TRANSLATION_PROVIDER=nllb
```

To select the implemented Google translation provider instead:

```env
TRANSLATION_PROVIDER=google
GOOGLE_TRANSLATE_API_KEY=your-key
```

The provider selector chooses Google only when its setting is exactly `google`; other values use NLLB. Google sends the input to an external API. It is an alternative provider, not an automatic fallback after an NLLB error.

NLLB, LaBSE, and NLI inference run in the API process through Transformers.js. Model loading may download files when they are not already cached. The local translation service still warms up on startup even when Google is selected, because it remains registered in the module.

### 5.4 Translation failure behavior

If NLLB throws, the service logs a warning and returns the original text. Google also returns the original text on missing credentials, HTTP errors, or request failures.

The ingestion service sets `translationStatus` from whether translation was requested, rather than whether it actually succeeded. A non-English item can therefore be marked `TRANSLATED` while still containing original-language text. The current translation path does not set `FAILED` for these caught errors.

This can affect later comparisons, particularly the NLI model's interpretation of the text.

## 6. How summaries and CMS drafts are created

There are two different fields to understand:

| Field | Actual behavior |
| --- | --- |
| `translatedSummary` | Translated source excerpt, or the original excerpt for English sources; null if no excerpt exists |
| CMS `summary` | First 280 characters of `translatedSummary`, falling back to the translated title |

The draft is built as follows:

```text
headline = translatedTitle.slice(0, 180)
summary  = (translatedSummary ?? translatedTitle).slice(0, 280)
content  = (translatedSummary ?? translatedTitle)
           + two newlines
           + "Read the full story at SOURCE_NAME: SOURCE_URL"
```

This is excerpt reuse and character truncation. It does not generate a new abstract, combine multiple articles into one summary, or check whether truncation cuts a sentence or word.

The CMS draft also receives:

- A slug based on the headline plus an eight-character UUID fragment.
- A wire-desk author label identifying the source.
- Free access.
- Empty category and tag lists.
- The source ID, source URL, and original publication date.

The text used for fact checking is the translated title plus the translated excerpt when available. It uses the stored ingestion text, not just the CMS's 280-character summary.

To add actual AI summarization in the future, a separate summarization stage would need to be implemented. No summarization model is currently called in this workflow.

## 7. Finding related evidence

### 7.1 Create a semantic embedding

The service builds a claim:

```text
claimText = translatedTitle + ". " + translatedSummary
```

If there is no excerpt, the claim is just the title.

LaBSE converts this text into a numeric vector using mean pooling and normalization. The vector is saved with the ingestion record so future items can be compared against it.

If embedding generation fails, the service logs a warning and returns an empty vector. An empty claim embedding produces no evidence candidates.

### 7.2 Search the stored corpus

The retrieval service reads the latest 500 ingestion records ordered by `fetchedAt`, with a non-null embedding and a translation status other than `FAILED`.

It then excludes the current item and records with empty embeddings, calculates cosine similarity, keeps candidates with similarity **at least 0.55**, sorts them from most to least similar, and takes the top **five**.

```text
cosineSimilarity(a, b) = dot(a, b) / (length(a) * length(b))
```

The 500-record limit is applied before excluding the current record and filtering candidates. It is a record-count window, not a fixed number of days.

Similarity measures semantic relatedness. It is not a probability of truth and does not show whether the articles agree. Contradictory reports about the same event can be highly similar.

The search uses already stored ingestion records. It does not perform a new web search for independent confirmation. Drafts and items that have not passed editorial review can still be evidence.

## 8. Assigning support, contradiction, and neutral probabilities

Each retrieved evidence item is paired with the new claim:

```text
premise    = evidence item's title and excerpt
hypothesis = new item's title and excerpt
```

The NLI tokenizer receives these as a text pair with padding and truncation enabled. The model returns logits, which are converted into class probabilities using softmax:

```text
p_i = exp(logit_i - maxLogit) / sum(exp(logit_j - maxLogit))
```

The model's label mapping identifies three classes:

| Class | Meaning in this comparison |
| --- | --- |
| Entailment | The evidence supports the claim |
| Contradiction | The evidence conflicts with the claim |
| Neutral | The evidence does not establish support or contradiction |

For illustration, an output could be:

```json
{
  "entailment": 0.82,
  "neutral": 0.12,
  "contradiction": 0.06
}
```

These values describe the model's classification of the relationship between two texts. They do not directly measure whether either text describes reality correctly.

The application converts probabilities into a discrete stance:

```text
supports: entailment > contradiction AND entailment >= 0.45
refutes:  contradiction > entailment AND contradiction >= 0.45
neutral:  otherwise
```

The neutral probability is not directly compared in those rules. Ties between entailment and contradiction become neutral.

If NLI scoring fails, the fallback is entailment 0, neutral 1, contradiction 0, which becomes neutral evidence.

## 9. Calculating the credibility score

### 9.1 Weight each evidence item

```text
evidenceWeight = trustTierWeight * cosineSimilarity
```

| Trust tier | Weight |
| --- | --- |
| 1 | 1.0 |
| 2 | 0.7 |
| 3 | 0.4 |
| Missing or unrecognized tier | 0.4 |

For example, tier-2 evidence with similarity 0.80 receives weight `0.7 * 0.80 = 0.56`.

After selecting the stance, the aggregation does **not** multiply the weight by the NLI probability. Entailment 0.46 and entailment 0.99 can contribute the same supporting weight if they resolve to the same stance and have the same trust tier and similarity.

### 9.2 Add the weights

Define:

```text
S = sum of supporting evidence weights
R = sum of refuting evidence weights
T = sum of ALL evidence weights, including neutral evidence
N = number of distinct non-null source IDs among supporting/refuting evidence
```

The code uses `T = 1` if the summed total is zero.

### 9.3 Apply source coverage

```text
coverageFactor = min(N / 3, 1)
netScore       = (S - R) / T
rawScore       = 50 + 50 * netScore
credibility    = round(50 + (rawScore - 50) * coverageFactor)
```

The result is clamped to the range 0–100.

Coverage pulls the score toward 50 when fewer than three distinct source IDs provide a non-neutral stance. With only support and no neutral/refuting weight:

| Distinct supporting source IDs | Maximum resulting score |
| --- | --- |
| 1 | 67 |
| 2 | 83 |
| 3 or more | 100 |

Multiple items from the same source each contribute evidence weight, but that source ID counts only once toward coverage. The code does not establish that different source IDs represent editorially independent reporting.

### 9.4 Special case: no evidence

If retrieval finds no candidates, aggregation is bypassed:

```text
verdict = insufficient
credibilityScore = 35
evidence = []
```

If candidates exist but all are neutral, aggregation returns score 50 and verdict `insufficient`. Thus insufficient evidence can produce either 35 or 50 depending on whether candidates were found.

## 10. Selecting the verdict

The conditions are evaluated in this order:

| Condition | Verdict |
| --- | --- |
| `S == 0` and `R == 0` | `insufficient` |
| Both positive and `abs(S - R) < 0.15 * T` | `mixed` |
| `S > R` | `supported` |
| Otherwise | `refuted` |

The mixed comparison is strictly less than 15% of total weight. Neutral evidence contributes to `T`, so it affects both score strength and the mixed-verdict boundary.

## 11. Worked scoring examples

These are invented examples to demonstrate the implemented arithmetic.

### Example A: two sources support, one refutes

| Evidence | Tier | Similarity | Stance | Weight |
| --- | --- | --- | --- | --- |
| Source A | 1 | 0.90 | Supports | 0.90 |
| Source B | 2 | 0.80 | Supports | 0.56 |
| Source C | 3 | 0.75 | Refutes | 0.30 |

```text
S = 1.46
R = 0.30
T = 1.76
N = 3
coverageFactor = 1
netScore = 1.16 / 1.76 = 0.65909...
credibility = round(50 + 50 * 0.65909...) = 83
```

The difference `1.16` exceeds `0.15 * 1.76 = 0.264`, so the verdict is `supported`. With the default threshold of 75, this story auto-publishes even though one candidate refutes it.

### Example B: one source supports

```text
S = 0.90, R = 0, T = 0.90, N = 1
coverageFactor = 1/3
rawScore = 100
credibility = round(50 + 50/3) = 67
verdict = supported
```

This remains in review at threshold 75. A supported verdict alone is insufficient for auto-publication.

### Example C: equally weighted disagreement

```text
S = 0.80, R = 0.80, T = 1.60, N = 2
netScore = 0
credibility = 50
verdict = mixed
```

This remains in review.

### Example D: neutral evidence dilutes support

Suppose three distinct sources each provide supporting weight 0.60, and a fourth provides neutral weight 0.90:

```text
S = 1.80, R = 0, T = 2.70, N = 3
coverageFactor = 1
credibility = round(50 + 50 * (1.80 / 2.70)) = 83
verdict = supported
```

Without the neutral item, the same three supporting items would yield 100.

## 12. Auto-publication and editorial review

The service publishes only when both checks pass:

```text
verdict == supported AND credibilityScore >= autoPublishThreshold
```

The threshold defaults to 75 and is stored in `ingestion_settings`. Authorized users can set an integer from 0 through 100.

Auto-publication sets the article status to published, records the current `publishedAt`, and sets `autoPublished = true`.

Other successfully processed articles remain drafts. The review queue selects drafts with `autoPublished = false` and an origin source ID.

Approval publishes the article, records the reviewer's name, and sets the publication time. Rejection deletes the CMS article and clears its link from the ingestion record. The ingestion record remains, so its URL is still considered a duplicate and its embedding can still participate in retrieval.

Reports are created during ingestion. This path does not automatically rescore earlier stories when new supporting or contradicting items arrive. Processing order therefore affects the evidence available to each story.

## 13. Stored records and traceability

| Table | Stored information |
| --- | --- |
| `news_sources` | Source configuration, language, tier, selectors, active flag |
| `ingested_articles` | Original and translated text, URL, hash, embedding, source linkage, fetch time, source publication time |
| `fact_check_reports` | Article ID, verdict, score, evidence list, model-version label, check time |
| CMS article table | Reader-facing draft/published content, source attribution, publication metadata |

Each saved evidence item contains the source name, URL, original language, a claim-text snippet limited to 220 characters, stance, and trust tier.

Raw NLI probabilities, cosine similarities, and calculated evidence weights are not saved in the report. Reproducing the exact historical score from the report alone is therefore not possible.

The stored model-version label is currently the fixed string `LaBSE+nli-deberta-v3-xsmall/v1`. Overriding `NLI_MODEL_ID` does not update that label automatically.

The dates serve different purposes:

- `sourcePublishedAt`: when the original outlet says it published the item.
- `fetchedAt`: when this platform collected the item.
- `checkedAt`: when this platform created the fact-check report.
- `publishedAt`: when the CMS article became published here.

## 14. Running and monitoring ingestion

The scheduled job uses cron expression `0 6 * * *`, meaning daily at 06:00 in the server process's timezone. No timezone is specified by the decorator; this is not automatically the reader's timezone. The schedule is a code constant, not an environment setting.

Editorial users can also trigger an individual source or all active sources. Manual API triggers return `{ "started": true }` immediately while processing continues in the background.

All endpoints below use the `/api/ingestion` prefix and require editorial JWT authentication:

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/sources` | List source configurations |
| POST | `/sources` | Add a source |
| PATCH | `/sources/:id` | Edit a source |
| DELETE | `/sources/:id` | Delete a source |
| POST | `/run` | Start all active sources |
| POST | `/sources/:id/run` | Start one source |
| GET | `/run/status` | Read progress and counters |
| GET | `/review-queue` | List queued drafts |
| POST | `/review-queue/:articleId/approve` | Publish a queued draft |
| POST | `/review-queue/:articleId/reject` | Reject a queued draft |
| GET | `/settings` | Read publication threshold |
| PATCH | `/settings` | Update publication threshold |

Writers, editors, managing editors, and admins can view. Managing editors and admins can manage sources, start runs, change settings, and approve/reject queued items.

Run status includes source progress, article progress, timestamps, an error field, and per-source counts: `fetched`, `created`, `skippedDuplicate`, `autoPublished`, `reviewQueued`, and `failed`.

This status is held in API-process memory. It is not a durable job queue or a distributed lock. Manual controllers check whether a run is already active, but the scheduled handler does not perform that check.

## 15. Failures and practical limits

| Situation | Current behavior |
| --- | --- |
| RSS fetch fails | Log warning and return no items |
| HTML request fails or selectors are missing | Log warning and return no items |
| Translation fails | Return original text; status may still say translated |
| Embedding fails | Return empty embedding; retrieval finds no candidates for that claim |
| NLI fails | Treat the evidence as neutral |
| An item throws during processing | Increment `failed`, log warning, continue with later items |
| No related candidates | Score 35, verdict insufficient, leave in review |

An adapter failure can appear as zero fetched items rather than a nonzero `failed` counter, because adapters catch their own fetch errors.

Processing a story involves multiple database writes without a transaction around the complete workflow. If a later stage fails, earlier records may remain; a subsequent run can skip the saved URL rather than retrying the unfinished stages.

The score also has these interpretation limits:

- It compares collected text with other collected text; agreement can repeat an original error.
- Different source IDs are treated as source diversity without detecting shared ownership, syndication, or copied reporting.
- Evidence from the claim's own source is allowed; only the current ingestion record is excluded.
- The top five candidates can include several items from one outlet, potentially displacing other outlets.
- Headlines and excerpts may omit facts needed to resolve a claim.
- Translation errors and tokenizer truncation can change the apparent relationship between texts.
- The entire title-plus-excerpt is treated as one claim; individual factual statements are not extracted and verified separately.
- There is no measured probability calibration or evaluation dataset wired into the scoring formula.

These limits explain why the application provides source attribution, evidence, and an editorial queue alongside the automated score.

## 16. Code map

All paths below are relative to `apps/api/src/ingestion/`.

| File | Responsibility |
| --- | --- |
| `ingestion.service.ts` | Orchestrate collection, translation, storage, drafts, scoring, and publication |
| `ingestion.controller.ts` | Authenticated source management, runs, review, and settings |
| `ingestion.module.ts` | Register services and seed the initial source list |
| `scheduler/ingestion.scheduler.ts` | Daily scheduled run |
| `sources/rss-source.adapter.ts` | Parse RSS feeds |
| `sources/html-source.adapter.ts` | Parse configured HTML listings |
| `translation/translation.service.ts` | Select translation provider |
| `translation/nllb-translation.service.ts` | Local NLLB inference and fallback behavior |
| `translation/nllb-language-codes.ts` | Source-language code mapping |
| `translation/google-translation.service.ts` | Optional external translation provider |
| `fact-check/embedding.service.ts` | LaBSE embeddings |
| `fact-check/retrieval.service.ts` | Corpus selection, similarity filtering, and top-five retrieval |
| `fact-check/nli-verifier.service.ts` | Text-pair probabilities and neutral error fallback |
| `fact-check/fact-check.service.ts` | Stances, trust weighting, coverage, score, verdict, and report storage |
| `entities/` | Persisted source, ingestion, settings, and report structures |
