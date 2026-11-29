import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/middleware/auth";
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
  notFoundResponse,
} from "@/lib/api-response";
import { payDriverForBooking } from "@/lib/driver-payment";
import { createLog, createNotification } from "@/lib/logging";

/**
 * US11: after the driver marks the trip as arrived, the passenger either
 * confirms that everything went well (the driver is then paid) or reports
 * a problem with a comment (an employee will handle it before any payment).
 *
 * Body: { ok: true } or { ok: false, comment: string }
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth(request);
    if (!user) {
      return unauthorizedResponse();
    }

    const { id } = await params;
    const body = await request.json();
    const ok = body.ok === true;
    const comment = typeof body.comment === "string" ? body.comment.trim() : "";

    if (!ok && comment.length < 10) {
      return errorResponse("Décrivez le problème en quelques mots (10 caractères minimum)");
    }
    if (comment.length > 1000) {
      return errorResponse("Le commentaire ne doit pas dépasser 1000 caractères");
    }

    const booking = await prisma.booking.findUnique({
      where: { id },
      include: { carpool: { select: { id: true, driverId: true, departure: true, destination: true } } },
    });

    if (!booking || booking.passengerId !== user.userId) {
      return notFoundResponse("Réservation non trouvée");
    }

    if (booking.validation !== "PENDING") {
      return errorResponse(
        booking.validation
          ? "Vous avez déjà donné votre retour sur ce trajet"
          : "Ce trajet n'est pas encore terminé"
      );
    }

    const paid = await prisma.$transaction(async (tx) => {
      // Guard on validation=PENDING so a double submit cannot be processed twice
      const updated = await tx.booking.updateMany({
        where: { id, validation: "PENDING" },
        data: ok
          ? { validation: "VALIDATED", confirmed: true }
          : { validation: "REPORTED", reportComment: comment },
      });
      if (updated.count === 0) {
        return null;
      }
      return ok ? payDriverForBooking(tx, id) : 0;
    });

    if (paid === null) {
      return errorResponse("Vous avez déjà donné votre retour sur ce trajet");
    }

    const route = `${booking.carpool.departure} → ${booking.carpool.destination}`;
    if (ok) {
      createNotification({
        userId: booking.carpool.driverId,
        type: "credits",
        title: "Crédits reçus",
        message: `Un passager a validé le trajet ${route}. Vous avez reçu ${paid} crédits.`,
        data: { carpoolId: booking.carpool.id, credits: paid },
      }).catch(console.error);
    }

    createLog({
      timestamp: new Date(),
      action: ok ? "trip_validated" : "trip_reported",
      userId: user.userId,
      details: { bookingId: id, carpoolId: booking.carpool.id, driverPaid: paid },
      statusCode: 200,
    }).catch(console.error);

    return successResponse({
      validation: ok ? "VALIDATED" : "REPORTED",
      message: ok
        ? "Merci ! Le chauffeur a reçu ses crédits."
        : "Votre signalement a été transmis. Un employé va prendre contact avec le chauffeur.",
    });
  } catch (error) {
    console.error("Validate booking error:", error);
    return errorResponse("Erreur lors de la validation du trajet", 500);
  }
}
