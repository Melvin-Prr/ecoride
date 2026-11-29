import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse, notFoundResponse } from "@/lib/api-response";
import { requireStaff } from "@/lib/staff";
import { payDriverForBooking } from "@/lib/driver-payment";
import { createLog } from "@/lib/logging";

/**
 * US11/US12: once an employee has contacted the driver and sorted out a
 * reported trip, they close it. The driver is then paid for that booking.
 *
 * Body: { note: string } describing how the problem was handled.
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const staff = await requireStaff(request);
    if (!staff) {
      return errorResponse("Accès refusé. Espace réservé aux employés.", 403);
    }

    const { id } = await params;
    const body = await request.json();
    const note = typeof body.note === "string" ? body.note.trim() : "";
    if (note.length < 5 || note.length > 1000) {
      return errorResponse("Indiquez comment le problème a été réglé (5 à 1000 caractères)");
    }

    const booking = await prisma.booking.findUnique({ where: { id } });
    if (!booking || booking.validation !== "REPORTED") {
      return notFoundResponse("Signalement non trouvé ou déjà traité");
    }

    const paid = await prisma.$transaction(async (tx) => {
      const updated = await tx.booking.updateMany({
        where: { id, validation: "REPORTED" },
        data: { validation: "RESOLVED", resolutionNote: note },
      });
      if (updated.count === 0) {
        return null;
      }
      return payDriverForBooking(tx, id);
    });

    if (paid === null) {
      return notFoundResponse("Signalement non trouvé ou déjà traité");
    }

    createLog({
      timestamp: new Date(),
      action: "incident_resolved",
      userId: staff.id,
      details: { bookingId: id, driverPaid: paid, note },
      statusCode: 200,
    }).catch(console.error);

    return successResponse({ message: `Signalement clôturé. ${paid} crédits versés au chauffeur.` });
  } catch (error) {
    console.error("Resolve incident error:", error);
    return errorResponse("Erreur lors de la clôture du signalement", 500);
  }
}
