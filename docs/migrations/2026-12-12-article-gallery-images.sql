-- Run once against an EXISTING database before deploying with DB_SYNCHRONIZE=false.
-- Stores the optional in-article image gallery as a JSON array of URLs.
-- Do not rerun it if DB_SYNCHRONIZE=true has already created the column.
ALTER TABLE articles
  ADD COLUMN galleryImageUrls text NULL;
