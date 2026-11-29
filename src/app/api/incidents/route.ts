import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";
import { requireStaff } from "@/lib/staff";

/**
 * US12: trips a passenger reported as having gone badly, for employees.
 * Each entry gives the trip number, both participants' pseudo and email,
 * the departure and arrival dates and places, and the passenger's comment.
 */
export async function GET(request: NextRequest) {
  try {
    const staff = await requireStaff(request);
    if (!staff) {
      return errorResponse("Accès refusé. Espace réservé aux employés.", 403);
    }

    const bookings = await prisma.booking.findMany({
      where: { validation: "REPORTED" },
      include: {
        passenger: { select: { pseudo: true, email: true } },
        carpool: {
          include: { driver: { select: { pseudo: true, email: true } } },
        },
      },
      orderBy: { updatedAt: "desc" },
    });

    const incidents = bookings.map((booking) => ({
      id: booking.id,
      carpoolId: booking.carpool.id,
      comment: booking.reportComment,
      reportedAt: booking.updatedAt,
      seats: booking.seats,
      departure: booking.carpool.departure,
      destination: booking.carpool.destination,
      departureDate: booking.carpool.departureDate,
      departureTime: booking.carpool.departureTime,
      arrivalTime: booking.carpool.arrivalTime,
      passenger: booking.passenger,
      driver: booking.carpool.driver,
    }));

    return successResponse({ incidents, count: incidents.length });
  } catch (error) {
    console.error("Get incidents error:", error);
    return errorResponse("Erreur lors de la récupération des signalements", 500);
  }
}
