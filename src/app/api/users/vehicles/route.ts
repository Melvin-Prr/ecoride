import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/middleware/auth";
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
  validationErrorResponse,
} from "@/lib/api-response";

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth(request);
    if (!user) {
      return unauthorizedResponse();
    }

    const vehicles = await prisma.vehicle.findMany({
      where: { userId: user.userId },
      orderBy: { createdAt: "desc" },
    });

    return successResponse(vehicles);
  } catch (error) {
    console.error("Get vehicles error:", error);
    return errorResponse("Erreur lors de la récupération des véhicules", 500);
  }
}

const LICENSE_PLATE_PATTERN = /^[A-Z]{2}-?\d{3}-?[A-Z]{2}$/;

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth(request);
    if (!user) {
      return unauthorizedResponse();
    }

    const body = await request.json();
    const brand = typeof body.brand === "string" ? body.brand.trim() : "";
    const model = typeof body.model === "string" ? body.model.trim() : "";
    const color = typeof body.color === "string" ? body.color.trim() : "";
    const licensePlate =
      typeof body.licensePlate === "string" ? body.licensePlate.trim().toUpperCase() : "";
    const firstRegistrationDate = new Date(body.firstRegistrationDate);
    const { energyType } = body;
    const seats = Number(body.seats);

    // Validation
    const errors: Record<string, string> = {};

    if (!LICENSE_PLATE_PATTERN.test(licensePlate)) {
      errors.licensePlate = "La plaque doit être au format AB-123-CD";
    }

    if (!body.firstRegistrationDate || isNaN(firstRegistrationDate.getTime())) {
      errors.firstRegistrationDate = "La date de première immatriculation est requise";
    } else if (firstRegistrationDate > new Date()) {
      errors.firstRegistrationDate = "La date de première immatriculation ne peut pas être dans le futur";
    }

    if (!brand) {
      errors.brand = "La marque est requise";
    }

    if (!model) {
      errors.model = "Le modèle est requis";
    }

    if (!color) {
      errors.color = "La couleur est requise";
    }

    if (!energyType || !["ELECTRIC", "HYBRID", "GASOLINE", "DIESEL"].includes(energyType)) {
      errors.energyType = "Le type d'énergie est invalide";
    }

    if (!Number.isInteger(seats) || seats < 1 || seats > 8) {
      errors.seats = "Le nombre de places doit être entre 1 et 8";
    }

    if (Object.keys(errors).length > 0) {
      return validationErrorResponse(errors);
    }

    // Store plates in one format so the unique constraint catches duplicates
    const normalizedPlate = licensePlate.replace(
      /^([A-Z]{2})-?(\d{3})-?([A-Z]{2})$/,
      "$1-$2-$3"
    );

    const existing = await prisma.vehicle.findUnique({
      where: { licensePlate: normalizedPlate },
    });
    if (existing) {
      return validationErrorResponse({ licensePlate: "Cette plaque est déjà enregistrée" });
    }

    const vehicle = await prisma.vehicle.create({
      data: {
        licensePlate: normalizedPlate,
        firstRegistrationDate,
        brand,
        model,
        color,
        energyType,
        seats,
        userId: user.userId,
      },
    });

    return successResponse(vehicle, 201);
  } catch (error) {
    console.error("Create vehicle error:", error);
    return errorResponse("Erreur lors de l'ajout du véhicule", 500);
  }
}
