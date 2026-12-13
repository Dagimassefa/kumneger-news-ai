-- Run once against an EXISTING database before deploying with DB_SYNCHRONIZE=false.
-- Creates the advertisements table used by the sidebar ads on the reader site.
CREATE TABLE IF NOT EXISTS advertisements (
  id varchar(36) NOT NULL,
  title varchar(120) NOT NULL,
  description varchar(280) NULL,
  imageUrl varchar(500) NOT NULL,
  targetUrl varchar(500) NOT NULL,
  isActive tinyint NOT NULL DEFAULT 1,
  sortOrder int NOT NULL DEFAULT 0,
  startsAt datetime NULL,
  endsAt datetime NULL,
  clicks int NOT NULL DEFAULT 0,
  createdAt datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updatedAt datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (id)
);
