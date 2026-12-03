ALTER TABLE "public"."users"
  ALTER COLUMN "role" TYPE TEXT USING "role"::TEXT;

CREATE TABLE "public"."permissions" (
  "id" UUID NOT NULL,
  "key" TEXT NOT NULL,
  "module" TEXT NOT NULL,
  "action" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "description" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "permissions_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "permissions_key_key" ON "public"."permissions"("key");
CREATE INDEX "permissions_module_idx" ON "public"."permissions"("module");

CREATE TABLE "public"."roles" (
  "id" UUID NOT NULL,
  "schoolId" UUID,
  "key" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "description" TEXT,
  "isSystem" BOOLEAN NOT NULL DEFAULT false,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "roles_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "public"."role_permissions" (
  "roleId" UUID NOT NULL,
  "permissionId" UUID NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "role_permissions_pkey" PRIMARY KEY ("roleId", "permissionId")
);

ALTER TABLE "public"."roles"
  ADD CONSTRAINT "roles_schoolId_fkey"
  FOREIGN KEY ("schoolId") REFERENCES "public"."schools"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "public"."role_permissions"
  ADD CONSTRAINT "role_permissions_roleId_fkey"
  FOREIGN KEY ("roleId") REFERENCES "public"."roles"("id")
  ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT "role_permissions_permissionId_fkey"
  FOREIGN KEY ("permissionId") REFERENCES "public"."permissions"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

CREATE UNIQUE INDEX "roles_schoolId_key_key" ON "public"."roles"("schoolId", "key");
CREATE INDEX "roles_schoolId_idx" ON "public"."roles"("schoolId");
