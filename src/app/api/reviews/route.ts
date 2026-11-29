import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/middleware/auth";
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
  notFoundResponse,
  validationErrorResponse,
} from "@/lib/api-response";
import { createLog } from "@/lib/logging";

/**
 * US11: a passenger leaves a rating and a review on the driver of a trip
 * they took. The review is published only after an employee approves it (US12).
 *
 * Body: { bookingId: string, rating: 1-5, comment: string }
 */
export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth(request);
    if (!user) {
      return unauthorizedResponse();
    }

    const body = await request.json();
    const bookingId = typeof body.bookingId === "string" ? body.bookingId : "";
    const rating = Number(body.rating);
    const comment = typeof body.comment === "string" ? body.comment.trim() : "";

    const errors: Record<string, string> = {};
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      errors.rating = "La note doit être comprise entre 1 et 5";
    }
    if (comment.length < 10 || comment.length > 1000) {
      errors.comment = "L'avis doit contenir entre 10 et 1000 caractères";
    }
    if (Object.keys(errors).length > 0) {
      return validationErrorResponse(errors);
    }

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { carpool: { select: { id: true, driverId: true } }, review: { select: { id: true } } },
    });

    if (!booking || booking.passengerId !== user.userId) {
      return notFoundResponse("Réservation non trouvée");
    }

    // Only once the passenger has given their feedback on the trip
    if (booking.validation === null || booking.validation === "PENDING") {
      return errorResponse("Confirmez d'abord comment s'est passé le trajet");
    }

    if (booking.review) {
      return errorResponse("Vous avez déjà laissé un avis pour ce trajet");
    }

    const review = await prisma.review.create({
      data: {
        rating,
        comment,
        status: "PENDING",
        authorId: user.userId,
        recipientId: booking.carpool.driverId,
        carpoolId: booking.carpool.id,
        bookingId: booking.id,
      },
    });

    createLog({
      timestamp: new Date(),
      action: "review_created",
      userId: user.userId,
      details: { reviewId: review.id, bookingId, rating },
      statusCode: 201,
    }).catch(console.error);

    return successResponse(
      { review, message: "Merci ! Votre avis sera publié après validation par notre équipe." },
      201
    );
  } catch (error) {
    console.error("Create review error:", error);
    return errorResponse("Erreur lors de l'envoi de l'avis", 500);
  }
}
