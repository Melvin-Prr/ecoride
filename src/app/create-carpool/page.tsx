"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/AuthContext";
import { canDrive } from "@/lib/roles";
import Link from "next/link";
import { DashboardHeader } from "@/components/dashboard";
import {
  MapPin,
  Calendar,
  Clock,
  Euro,
  Car,
  Users,
  MessageCircle,
  AlertCircle,
} from "lucide-react";

interface Vehicle {
  id: string;
  brand: string;
  model: string;
  energyType: string;
  seats: number;
}

export default function CreateCarpoolPage() {
  const { user, token, loading: authLoading } = useAuth();
  const router = useRouter();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    departure: "",
    destination: "",
    departureDate: "",
    departureTime: "",
    arrivalTime: "",
    availableSeats: 1,
    pricePerSeat: 10,
    vehicleId: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const fetchVehicles = useCallback(async () => {
    try {
      const response = await fetch("/api/users/vehicles", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (response.ok) {
        setVehicles(data.data);
        if (data.data.length > 0) {
          setFormData((prev) => ({ ...prev, vehicleId: data.data[0].id }));
        }
      } else {
        console.error("Failed to load vehicles:", data.error);
      }
    } catch (error) {
      console.error("Error fetching vehicles:", error);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
      return;
    }

    if (user && token) {
      if (!canDrive(user.role)) {
        alert(
          "Seuls les chauffeurs peuvent créer des trajets. Choisissez le rôle chauffeur dans votre profil."
        );
        router.push("/profile");
        return;
      }
      fetchVehicles();
    }
  }, [user, token, authLoading, router, fetchVehicles]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrors({});

    // Validation
    const newErrors: Record<string, string> = {};

    if (!formData.departure.trim()) {
      newErrors.departure = "Le lieu de départ est requis";
    }
    if (!formData.destination.trim()) {
      newErrors.destination = "Le lieu d'arrivée est requis";
    }
    if (!formData.departureDate) {
      newErrors.departureDate = "La date de départ est requise";
    } else {
      const selectedDate = new Date(formData.departureDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (selectedDate < today) {
        newErrors.departureDate = "La date de départ ne peut pas être dans le passé";
      }
    }
    if (!formData.departureTime) {
      newErrors.departureTime = "L'heure de départ est requise";
    }
    if (!formData.arrivalTime) {
      newErrors.arrivalTime = "L'heure d'arrivée est requise";
    }
    if (
      formData.departureTime &&
      formData.arrivalTime &&
      formData.departureTime >= formData.arrivalTime
    ) {
      newErrors.arrivalTime = "L'heure d'arrivée doit être après l'heure de départ";
    }
    if (formData.availableSeats < 1 || formData.availableSeats > 8) {
      newErrors.availableSeats = "Le nombre de places doit être entre 1 et 8";
    }
    if (formData.pricePerSeat < 1) {
      newErrors.pricePerSeat = "Le prix par place doit être au moins 1 crédit";
    }
    if (!formData.vehicleId) {
      newErrors.vehicleId = "Veuillez sélectionner un véhicule ou en ajouter un";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch("/api/carpools", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          departure: formData.departure,
          destination: formData.destination,
          departureDate: formData.departureDate,
          departureTime: formData.departureTime,
          arrivalTime: formData.arrivalTime,
          availableSeats: formData.availableSeats,
          pricePerSeat: formData.pricePerSeat,
          vehicleId: formData.vehicleId,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        alert("Trajet créé avec succès !");
        router.push(`/covoiturages/${data.data.id}`);
      } else {
        setErrors({
          ...(data.errors || {}),
          general:
            data.error ||
            (data.errors
              ? "Veuillez corriger les champs indiqués"
              : "Erreur lors de la création du trajet"),
        });
      }
    } catch (error) {
      console.error("Error creating carpool:", error);
      setErrors({ general: "Erreur lors de la création du trajet. Veuillez réessayer." });
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-surface py-8 px-4 flex items-center justify-center">
        <p className="text-muted-foreground">Chargement...</p>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-surface px-4 pb-16 pt-6 md:pt-10">
      <div className="mx-auto max-w-4xl">
        <div className="mb-6">
          <DashboardHeader
            eyebrow="Conducteur"
            title="Proposer un trajet"
            subtitle="Partagez votre trajet et gagnez des crédits à chaque passager."
          />
        </div>

        {vehicles.length === 0 && (
          <Card className="mb-6 border-orange-200 bg-orange-50">
            <CardContent className="pt-6">
              <div className="flex items-start gap-4">
                <AlertCircle className="h-6 w-6 text-orange-600 shrink-0 mt-1" />
                <div>
                  <h3 className="font-semibold text-darker mb-2">Aucun véhicule enregistré</h3>
                  <p className="text-muted-foreground mb-3">
                    Vous devez d&apos;abord ajouter un véhicule à votre profil pour proposer un
                    trajet.
                  </p>
                  <Button asChild size="sm">
                    <Link href="/profile#vehicules">Ajouter un véhicule</Link>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <form onSubmit={handleSubmit}>
          <div className="space-y-6">
            {/* Trip Details */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-primary" />
                  Détails du trajet
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {errors.general && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-start gap-2">
                    <AlertCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
                    <p className="text-sm text-red-600">{errors.general}</p>
                  </div>
                )}

                <div className="grid md:grid-cols-2 gap-4">
                  {/* Departure */}
                  <div className="space-y-2">
                    <Label htmlFor="departure">
                      Lieu de départ <span className="text-red-600">*</span>
                    </Label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-3 h-5 w-5 text-muted-foreground/70" />
                      <Input
                        id="departure"
                        type="text"
                        placeholder="Paris, 75001"
                        value={formData.departure}
                        onChange={(e) => setFormData({ ...formData, departure: e.target.value })}
                        className={`pl-10 ${errors.departure ? "border-red-500" : ""}`}
                      />
                    </div>
                    {errors.departure && <p className="text-sm text-red-600">{errors.departure}</p>}
                  </div>

                  {/* Destination */}
                  <div className="space-y-2">
                    <Label htmlFor="destination">
                      Lieu d&apos;arrivée <span className="text-red-600">*</span>
                    </Label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-3 h-5 w-5 text-muted-foreground/70" />
                      <Input
                        id="destination"
                        type="text"
                        placeholder="Lyon, 69001"
                        value={formData.destination}
                        onChange={(e) => setFormData({ ...formData, destination: e.target.value })}
                        className={`pl-10 ${errors.destination ? "border-red-500" : ""}`}
                      />
                    </div>
                    {errors.destination && (
                      <p className="text-sm text-red-600">{errors.destination}</p>
                    )}
                  </div>

                  {/* Departure Date */}
                  <div className="space-y-2">
                    <Label htmlFor="departureDate">
                      Date de départ <span className="text-red-600">*</span>
                    </Label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-3 h-5 w-5 text-muted-foreground/70" />
                      <Input
                        id="departureDate"
                        type="date"
                        value={formData.departureDate}
                        onChange={(e) =>
                          setFormData({ ...formData, departureDate: e.target.value })
                        }
                        className={`pl-10 ${errors.departureDate ? "border-red-500" : ""}`}
                        min={new Date().toISOString().split("T")[0]}
                      />
                    </div>
                    {errors.departureDate && (
                      <p className="text-sm text-red-600">{errors.departureDate}</p>
                    )}
                  </div>

                  {/* Departure Time */}
                  <div className="space-y-2">
                    <Label htmlFor="departureTime">
                      Heure de départ <span className="text-red-600">*</span>
                    </Label>
                    <div className="relative">
                      <Clock className="absolute left-3 top-3 h-5 w-5 text-muted-foreground/70" />
                      <Input
                        id="departureTime"
                        type="time"
                        value={formData.departureTime}
                        onChange={(e) =>
                          setFormData({ ...formData, departureTime: e.target.value })
                        }
                        className={`pl-10 ${errors.departureTime ? "border-red-500" : ""}`}
                      />
                    </div>
                    {errors.departureTime && (
                      <p className="text-sm text-red-600">{errors.departureTime}</p>
                    )}
                  </div>

                  {/* Arrival Time */}
                  <div className="space-y-2">
                    <Label htmlFor="arrivalTime">
                      Heure d&apos;arrivée estimée <span className="text-red-600">*</span>
                    </Label>
                    <div className="relative">
                      <Clock className="absolute left-3 top-3 h-5 w-5 text-muted-foreground/70" />
                      <Input
                        id="arrivalTime"
                        type="time"
                        value={formData.arrivalTime}
                        onChange={(e) => setFormData({ ...formData, arrivalTime: e.target.value })}
                        className={`pl-10 ${errors.arrivalTime ? "border-red-500" : ""}`}
                      />
                    </div>
                    {errors.arrivalTime && (
                      <p className="text-sm text-red-600">{errors.arrivalTime}</p>
                    )}
                  </div>

                  {/* Available Seats */}
                  <div className="space-y-2">
                    <Label htmlFor="availableSeats">
                      Places disponibles <span className="text-red-600">*</span>
                    </Label>
                    <div className="relative">
                      <Users className="absolute left-3 top-3 h-5 w-5 text-muted-foreground/70" />
                      <Input
                        id="availableSeats"
                        type="number"
                        min={1}
                        max={8}
                        value={formData.availableSeats}
                        onChange={(e) =>
                          setFormData({ ...formData, availableSeats: parseInt(e.target.value) })
                        }
                        className={`pl-10 ${errors.availableSeats ? "border-red-500" : ""}`}
                      />
                    </div>
                    {errors.availableSeats && (
                      <p className="text-sm text-red-600">{errors.availableSeats}</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Pricing & Vehicle */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Euro className="h-5 w-5 text-accent-amber" />
                  Tarification et véhicule
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  {/* Price per seat */}
                  <div className="space-y-2">
                    <Label htmlFor="pricePerSeat">
                      Prix par place (crédits) <span className="text-red-600">*</span>
                    </Label>
                    <div className="relative">
                      <Euro className="absolute left-3 top-3 h-5 w-5 text-muted-foreground/70" />
                      <Input
                        id="pricePerSeat"
                        type="number"
                        min={1}
                        value={formData.pricePerSeat}
                        onChange={(e) =>
                          setFormData({ ...formData, pricePerSeat: parseInt(e.target.value) })
                        }
                        className={`pl-10 ${errors.pricePerSeat ? "border-red-500" : ""}`}
                      />
                    </div>
                    {errors.pricePerSeat && (
                      <p className="text-sm text-red-600">{errors.pricePerSeat}</p>
                    )}
                    <p className="text-sm text-muted-foreground">
                      Prix affiché aux passagers (avec 2 crédits de frais plateforme) :{" "}
                      {(formData.pricePerSeat || 0) + 2} crédits
                    </p>
                  </div>

                  {/* Vehicle */}
                  <div className="space-y-2">
                    <Label htmlFor="vehicleId">
                      Véhicule <span className="text-red-600">*</span>
                    </Label>
                    <div className="relative">
                      <Car className="absolute left-3 top-3 h-5 w-5 text-muted-foreground/70" />
                      <select
                        id="vehicleId"
                        value={formData.vehicleId}
                        onChange={(e) => setFormData({ ...formData, vehicleId: e.target.value })}
                        className={`w-full pl-10 pr-3 py-2 border rounded-md ${
                          errors.vehicleId ? "border-red-500" : "border-border"
                        }`}
                      >
                        {vehicles.length === 0 ? (
                          <option value="">Aucun véhicule disponible</option>
                        ) : (
                          vehicles.map((vehicle) => (
                            <option key={vehicle.id} value={vehicle.id}>
                              {vehicle.brand} {vehicle.model} - {vehicle.energyType} (
                              {vehicle.seats} places)
                            </option>
                          ))
                        )}
                      </select>
                    </div>
                    {errors.vehicleId && <p className="text-sm text-red-600">{errors.vehicleId}</p>}
                    <Link
                      href="/profile#vehicules"
                      className="text-sm text-primary hover:underline"
                    >
                      + Ajouter un nouveau véhicule
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Preferences */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageCircle className="h-5 w-5 text-primary" />
                  Préférences de trajet
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Les préférences affichées aux passagers (fumeur, animaux, préférences
                  personnelles) sont celles de votre profil.{" "}
                  <Link href="/profile#preferences" className="text-primary hover:underline">
                    Modifier mes préférences
                  </Link>
                </p>
              </CardContent>
            </Card>

            {/* Submit */}
            <div className="flex gap-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
                className="flex-1"
                disabled={submitting}
              >
                Annuler
              </Button>
              <Button
                type="submit"
                className="flex-1"
                disabled={submitting || vehicles.length === 0}
              >
                {submitting ? "Création..." : "Créer le trajet"}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
