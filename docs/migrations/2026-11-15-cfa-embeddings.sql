-- Run once against an EXISTING database before deploying with DB_SYNCHRONIZE=false.
-- Legacy rows keep NULL, which is interpreted as Xenova/LaBSE.
ALTER TABLE ingested_articles
  ADD COLUMN embeddingModel varchar(160) NULL;
