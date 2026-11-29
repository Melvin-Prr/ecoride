import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/middleware/auth";
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
  notFoundResponse,
} from "@/lib/api-response";

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth(request);
    if (!user) {
      return unauthorizedResponse();
    }

    const { id } = await params;
    const vehicle = await prisma.vehicle.findUnique({
      where: { id },
      include: { _count: { select: { carpools: true } } },
    });

    if (!vehicle || vehicle.userId !== user.userId) {
      return notFoundResponse("Véhicule non trouvé");
    }

    // Deleting a vehicle would cascade to its trips and their bookings
    if (vehicle._count.carpools > 0) {
      return errorResponse(
        "Ce véhicule est utilisé par un ou plusieurs trajets et ne peut pas être supprimé",
        409
      );
    }

    await prisma.vehicle.delete({ where: { id } });

    return successResponse({ id });
  } catch (error) {
    console.error("Delete vehicle error:", error);
    return errorResponse("Erreur lors de la suppression du véhicule", 500);
  }
}
