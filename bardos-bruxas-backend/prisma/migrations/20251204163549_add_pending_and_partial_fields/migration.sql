-- AlterTable
ALTER TABLE "Sale" ADD COLUMN     "isPending" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "partialAmount" DOUBLE PRECISION,
ADD COLUMN     "pendingTotal" DOUBLE PRECISION,
ADD COLUMN     "remainingAmount" DOUBLE PRECISION;
