-- CreateEnum
CREATE TYPE "PaymentMode" AS ENUM ('COUNTER', 'UPI', 'CARD');

-- AlterTable: add human-readable doctor name to doctors and backfill from users
ALTER TABLE "doctors" ADD COLUMN "name" TEXT NOT NULL DEFAULT '';

UPDATE "doctors" d
SET "name" = u."name"
FROM "users" u
WHERE d."userId" = u."id" AND d."name" = '';

-- AlterTable: add human-readable doctorName and paymentMode to appointments and backfill doctorName
ALTER TABLE "appointments"
  ADD COLUMN "doctorName" TEXT NOT NULL DEFAULT '',
  ADD COLUMN "paymentMode" "PaymentMode" NOT NULL DEFAULT 'COUNTER';

UPDATE "appointments" a
SET "doctorName" = d."name"
FROM "doctors" d
WHERE a."doctorId" = d."id" AND a."doctorName" = '';
