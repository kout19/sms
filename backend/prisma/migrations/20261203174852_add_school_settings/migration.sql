ALTER TABLE "public"."schools"
  ADD COLUMN "code" TEXT,
  ADD COLUMN "email" TEXT,
  ADD COLUMN "phone" TEXT,
  ADD COLUMN "website" TEXT,
  ADD COLUMN "logoUrl" TEXT,
  ADD COLUMN "address" TEXT,
  ADD COLUMN "city" TEXT,
  ADD COLUMN "region" TEXT,
  ADD COLUMN "country" TEXT,
  ADD COLUMN "preferences" JSONB DEFAULT '{}'::jsonb;

CREATE UNIQUE INDEX "schools_code_key" ON "public"."schools"("code");
