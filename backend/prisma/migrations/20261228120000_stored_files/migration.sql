-- Uploaded files kept in PostgreSQL for hosts without a persistent disk
-- (UPLOAD_STORAGE=database), split into small parts to keep memory use low.
-- Unused when uploads live on a volume.
CREATE TABLE "StoredFile" (
    "key" VARCHAR(300) NOT NULL,
    "part" INTEGER NOT NULL,
    "data" BYTEA NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StoredFile_pkey" PRIMARY KEY ("key", "part")
);
