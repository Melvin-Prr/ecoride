import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/middleware/auth";
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
} from "@/lib/api-response";
import { isSelfSelectableRole } from "@/lib/roles";

export async function PUT(request: NextRequest) {
  try {
    const user = await requireAuth(request);
    if (!user) {
      return unauthorizedResponse();
    }

    const body = await request.json();
    const { role } = body;

    // Validate role
    if (!isSelfSelectableRole(role)) {
      return errorResponse("Rôle invalide. Doit être PASSENGER, DRIVER ou PASSENGER_DRIVER");
    }

    // Employees and admins keep the role the platform gave them
    const current = await prisma.user.findUnique({
      where: { id: user.userId },
      select: { role: true },
    });
    if (!current) {
      return unauthorizedResponse();
    }
    if (current.role === "EMPLOYEE" || current.role === "ADMIN") {
      return errorResponse("Votre rôle ne peut pas être modifié", 403);
    }

    // Update user role
    const updatedUser = await prisma.user.update({
      where: { id: user.userId },
      data: { role },
      select: {
        id: true,
        email: true,
        pseudo: true,
        role: true,
        credits: true,
      },
    });

    return successResponse(updatedUser);
  } catch (error) {
    console.error("Update profile error:", error);
    return errorResponse("Erreur lors de la mise à jour du profil", 500);
  }
}

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth(request);
    if (!user) {
      return unauthorizedResponse();
    }

    // Get user bookings
    const bookings = await prisma.booking.findMany({
      where: { passengerId: user.userId },
      include: {
        carpool: {
          include: {
            driver: {
              select: {
                pseudo: true,
              },
            },
            vehicle: {
              select: {
                brand: true,
                model: true,
              },
            },
          },
        },
        review: {
          select: {
            id: true,
            rating: true,
            status: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // Get user carpools (as driver)
    const carpools = await prisma.carpool.findMany({
      where: { driverId: user.userId },
      include: {
        vehicle: {
          select: {
            brand: true,
            model: true,
          },
        },
        bookings: {
          include: {
            passenger: {
              select: {
                pseudo: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const reviewsCount = await prisma.review.count({
      where: { recipientId: user.userId, status: "APPROVED" },
    });

    return successResponse({
      bookings,
      carpools,
      reviewsCount,
    });
  } catch (error) {
    console.error("Get profile error:", error);
    return errorResponse("Erreur lors de la récupération du profil", 500);
  }
}
