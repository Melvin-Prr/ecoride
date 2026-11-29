import type { Prisma } from "@prisma/client";

/**
 * Pay the driver for one booking, once.
 *
 * The driver earns the price they set per seat; the platform keeps the
 * 2-credit fee included in platformPrice. Payment happens only after the
 * passenger confirms the trip went well, or after an employee resolves a
 * reported problem (US11).
 *
 * Returns the number of credits paid (0 if the booking was already paid).
 */
export async function payDriverForBooking(
  tx: Prisma.TransactionClient,
  bookingId: string
): Promise<number> {
  const booking = await tx.booking.findUnique({
    where: { id: bookingId },
    include: { carpool: { select: { driverId: true, pricePerSeat: true } } },
  });

  if (!booking || booking.driverPaid) {
    return 0;
  }

  // Mark as paid first, guarded on driverPaid=false, so a concurrent call cannot pay twice
  const marked = await tx.booking.updateMany({
    where: { id: bookingId, driverPaid: false },
    data: { driverPaid: true },
  });
  if (marked.count === 0) {
    return 0;
  }

  const amount = booking.carpool.pricePerSeat * booking.seats;
  await tx.user.update({
    where: { id: booking.carpool.driverId },
    data: { credits: { increment: amount } },
  });

  return amount;
}
