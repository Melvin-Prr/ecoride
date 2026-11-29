import { NextRequest } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { successResponse, errorResponse } from "@/lib/api-response";
import { getTripDurationMinutes } from "@/lib/carpool";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const from = searchParams.get("from");
    const to = searchParams.get("to");
    const date = searchParams.get("date");

    // Build where clause
    const where: Prisma.CarpoolWhereInput = {
      status: "PENDING",
      availableSeats: {
        gt: 0,
      },
    };

    if (from) {
      where.departure = {
        contains: from,
        mode: "insensitive",
      };
    }

    if (to) {
      where.destination = {
        contains: to,
        mode: "insensitive",
      };
    }

    // Never list trips from previous days
    const startOfToday = new Date();
    startOfToday.setUTCHours(0, 0, 0, 0);
    where.departureDate = { gte: startOfToday };

    if (date) {
      // Search for carpools on the specified date
      const searchDate = new Date(date);
      const nextDay = new Date(searchDate);
      nextDay.setDate(nextDay.getDate() + 1);

      where.departureDate = {
        gte: searchDate > startOfToday ? searchDate : startOfToday,
        lt: nextDay,
      };
    }

    // Fetch carpools with related data
    const carpools = await prisma.carpool.findMany({
      where,
      include: {
        driver: {
          select: {
            id: true,
            pseudo: true,
            reviewsReceived: {
              where: {
                status: "APPROVED",
              },
              select: {
                rating: true,
              },
            },
          },
        },
        vehicle: {
          select: {
            brand: true,
            model: true,
            energyType: true,
          },
        },
      },
      orderBy: {
        departureDate: "asc",
      },
    });

    // Calculate average rating for each driver
    const carpoolsWithRating = carpools.map((carpool) => {
      const reviews = carpool.driver.reviewsReceived;
      const avgRating =
        reviews.length > 0
          ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
          : 0;

      return {
        id: carpool.id,
        departure: carpool.departure,
        destination: carpool.destination,
        departureDate: carpool.departureDate,
        departureTime: carpool.departureTime,
        arrivalTime: carpool.arrivalTime,
        availableSeats: carpool.availableSeats,
        platformPrice: carpool.platformPrice,
        driver: {
          pseudo: carpool.driver.pseudo,
          rating: avgRating > 0 ? Number(avgRating.toFixed(1)) : undefined,
        },
        vehicle: {
          energyType: carpool.vehicle.energyType,
        },
        durationMinutes: getTripDurationMinutes(carpool.departureTime, carpool.arrivalTime),
      };
    });

    // If no results for that date, suggest the date of the next available trip
    if (carpoolsWithRating.length === 0 && date) {
      const dayAfter = new Date(date);
      dayAfter.setDate(dayAfter.getDate() + 1);

      const nextTrip = await prisma.carpool.findFirst({
        where: {
          ...where,
          departureDate: { gte: dayAfter > startOfToday ? dayAfter : startOfToday },
        },
        orderBy: { departureDate: "asc" },
        select: { departureDate: true },
      });

      return successResponse({
        carpools: [],
        suggestion: nextTrip
          ? {
              message: "Aucun covoiturage trouvé pour cette date",
              alternativeDate: nextTrip.departureDate.toISOString().split("T")[0],
            }
          : null,
      });
    }

    return successResponse({
      carpools: carpoolsWithRating,
      count: carpoolsWithRating.length,
    });
  } catch (error) {
    console.error("Search error:", error);
    return errorResponse("Erreur lors de la recherche", 500);
  }
}
