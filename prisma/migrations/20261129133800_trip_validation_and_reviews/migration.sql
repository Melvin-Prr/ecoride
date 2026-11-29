-- CreateEnum
CREATE TYPE "TripValidation" AS ENUM ('PENDING', 'VALIDATED', 'REPORTED', 'RESOLVED');

-- AlterTable
ALTER TABLE "bookings" ADD COLUMN     "driverPaid" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "reportComment" TEXT,
ADD COLUMN     "resolutionNote" TEXT,
ADD COLUMN     "validation" "TripValidation";

-- AlterTable
ALTER TABLE "reviews" ADD COLUMN     "bookingId" TEXT,
ADD COLUMN     "carpoolId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "reviews_bookingId_key" ON "reviews"("bookingId");

-- AddForeignKey
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_carpoolId_fkey" FOREIGN KEY ("carpoolId") REFERENCES "carpools"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "bookings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

