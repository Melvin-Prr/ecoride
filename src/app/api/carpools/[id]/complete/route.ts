import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/auth";
import { errorResponse, successResponse } from "@/lib/api-response";
import { sendTripCompletedNotification } from "@/lib/email";
import { createLog, createNotification } from "@/lib/logging";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Verify authentication
    const authHeader = req.headers.get("authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return errorResponse("Token manquant", 401);
    }

    const token = authHeader.substring(7);
    const decoded = verifyToken(token);
    if (!decoded) {
      return errorResponse("Token invalide", 401);
    }

    const userId = decoded.userId;
    const carpoolId = (await params).id;

    // Find carpool
    const carpool = await prisma.carpool.findUnique({
where: { id: carpoolId },
      include: {
        driver: true,
        bookings: {
          where: { status: "CONFIRMED" },
          include: { passenger: true },
        },
      },
    });

    if (!carpool) {
      return errorResponse("Covoiturage introuvable", 404);
    }

    // Verify user is the driver
    if (carpool.driverId !== userId) {
      return errorResponse("Seul le conducteur peut terminer ce trajet", 403);
    }

    // Verify status
    if (carpool.status !== "IN_PROGRESS") {
      return errorResponse(
        carpool.status === "PENDING"
          ? "Vous devez d'abord démarrer le trajet"
          : "Ce trajet est déjà terminé",
        400
      );
    }

    const confirmedBookings = carpool.bookings;

    // Mark the trip as arrived. The driver is not paid yet: each passenger
    // must first confirm the trip went well (US11).
    const updatedCarpool = await prisma.$transaction(async (tx) => {
      const updated = await tx.carpool.update({
        where: { id: carpoolId },
        data: { status: "COMPLETED" },
      });

      await tx.booking.updateMany({
        where: { carpoolId, status: "CONFIRMED" },
        data: { validation: "PENDING" },
      });

      return updated;
    });

    // Send trip completed emails with review request to all passengers
    const emailPromises = confirmedBookings.map((booking) =>
      sendTripCompletedNotification({
        passengerName: booking.passenger.pseudo,
        passengerEmail: booking.passenger.email,
        driverName: carpool.driver.pseudo,
        departure: carpool.departure,
        destination: carpool.destination,
        carpoolId: carpool.id,
      }).catch((error) => {
        console.error(
          `Failed to send trip completed email to ${booking.passenger.email}:`,
          error
        );
      })
    );

    // Send all emails in parallel (don't wait for completion)
    Promise.all(emailPromises).catch((error) =>
      console.error("Some trip completed emails failed:", error)
    );

    // Create notifications for all passengers and driver
    confirmedBookings.forEach((booking) => {
      createNotification({
        userId: booking.passengerId,
        type: "trip_complete",
        title: "Trajet terminé",
        message: `Le trajet ${carpool.departure} → ${carpool.destination} est terminé. Confirmez qu'il s'est bien passé depuis votre espace.`,
        data: { carpoolId: carpool.id, bookingId: booking.id },
      }).catch(console.error);
    });

    // Log trip completion
    createLog({
      timestamp: new Date(),
      action: "trip_completed",
      userId: userId,
      details: {
        carpoolId: carpool.id,
        passengersCount: confirmedBookings.length,
      },
      statusCode: 200,
    }).catch(console.error);

    return successResponse({
      carpool: updatedCarpool,
      message:
        confirmedBookings.length > 0
          ? "Trajet terminé. Vos crédits seront versés dès que les passagers auront confirmé que tout s'est bien passé."
          : "Trajet terminé.",
    });
  } catch (error) {
    console.error("Complete carpool error:", error);
    return errorResponse("Erreur lors de la finalisation du trajet", 500);
  }
}
