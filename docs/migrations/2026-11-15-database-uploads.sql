CREATE TABLE IF NOT EXISTS uploads (
  id varchar(36) NOT NULL,
  mimeType varchar(64) NOT NULL,
  data longblob NOT NULL,
  createdAt datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (id)
);
