"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { User, Coins, Star, Search, Car, Calendar, Clock, Users, ArrowRight } from "lucide-react";
import Link from "next/link";
import DriverSettings from "@/components/DriverSettings";
import TripFeedback, { FeedbackBooking } from "@/components/TripFeedback";
import { ROLE_LABELS, canDrive } from "@/lib/roles";
import { DashboardShell, StatCard, EmptyState, StatusBadge } from "@/components/dashboard";

type CarpoolStatus = "PENDING" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";

interface ProfileBooking extends FeedbackBooking {
  seats: number;
  status: "PENDING" | "CONFIRMED" | "CANCELLED";
  carpool: {
    id: string;
    departure: string;
    destination: string;
    departureDate: string;
    departureTime: string;
    platformPrice: number;
    status: CarpoolStatus;
    driver: { pseudo: string };
  };
}

interface ProfileCarpool {
  id: string;
  departure: string;
  destination: string;
  departureDate: string;
  departureTime: string;
  availableSeats: number;
  platformPrice: number;
  status: CarpoolStatus;
}

interface ProfileData {
  bookings: ProfileBooking[];
  carpools: ProfileCarpool[];
  reviewsCount: number;
}

function TripHeader({
  departure,
  destination,
  date,
  time,
  badge,
}: {
  departure: string;
  destination: string;
  date: string;
  time: string;
  badge: { label: string; tone: "red" | "green" | "amber" | "primary" | "neutral" };
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <p className="flex flex-wrap items-center gap-2 font-heading text-lg font-semibold text-darker">
          {departure}
          <ArrowRight className="h-4 w-4 text-muted-foreground" />
          {destination}
        </p>
        <p className="mt-1 flex items-center gap-3 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <Calendar className="h-4 w-4" />
            {new Date(date).toLocaleDateString("fr-FR", {
              weekday: "short",
              day: "numeric",
              month: "short",
            })}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            {time}
          </span>
        </p>
      </div>
      <StatusBadge tone={badge.tone}>{badge.label}</StatusBadge>
    </div>
  );
}

export default function ProfilePage() {
  const { user, token, loading: authLoading, refreshUser } = useAuth();
  const router = useRouter();
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"bookings" | "carpools">("bookings");
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchProfileData = useCallback(async () => {
    try {
      const response = await fetch("/api/users/profile", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (response.ok) {
        setProfileData(data.data);
      } else {
        console.error("Failed to load profile:", data.error);
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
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
      fetchProfileData();
    }
  }, [user, token, authLoading, router, fetchProfileData]);

  const handleCancelBooking = async (bookingId: string) => {
    if (
      !confirm(
        "Êtes-vous sûr de vouloir annuler cette réservation ? Vos crédits seront remboursés."
      )
    ) {
      return;
    }

    setActionLoading(bookingId);
    try {
      const response = await fetch(`/api/bookings/${bookingId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (response.ok) {
        alert(
          `Réservation annulée avec succès. ${data.data.refundedCredits} crédits ont été remboursés.`
        );
        // Refresh profile data
        fetchProfileData();
      } else {
        alert(data.error || "Erreur lors de l'annulation de la réservation");
      }
    } catch (error) {
      console.error("Error canceling booking:", error);
      alert("Erreur lors de l'annulation de la réservation");
    } finally {
      setActionLoading(null);
    }
  };

  const handleCancelCarpool = async (carpoolId: string) => {
    if (
      !confirm(
        "Êtes-vous sûr de vouloir annuler ce trajet ? Tous les passagers seront remboursés et notifiés."
      )
    ) {
      return;
    }

    setActionLoading(carpoolId);
    try {
      const response = await fetch(`/api/carpools/${carpoolId}/cancel`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (response.ok) {
        alert(data.data.message);
        // Refresh profile data
        fetchProfileData();
      } else {
        alert(data.error || "Erreur lors de l'annulation du trajet");
      }
    } catch (error) {
      console.error("Error canceling carpool:", error);
      alert("Erreur lors de l'annulation du trajet");
    } finally {
      setActionLoading(null);
    }
  };

  const handleStartTrip = async (carpoolId: string) => {
    if (!confirm("Confirmer le démarrage du trajet ?")) {
      return;
    }

    setActionLoading(carpoolId);
    try {
      const response = await fetch(`/api/carpools/${carpoolId}/start`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (response.ok) {
        alert(data.data.message);
        // Refresh profile data
        fetchProfileData();
      } else {
        alert(data.error || "Erreur lors du démarrage du trajet");
      }
    } catch (error) {
      console.error("Error starting trip:", error);
      alert("Erreur lors du démarrage du trajet");
    } finally {
      setActionLoading(null);
    }
  };

  const handleCompleteTrip = async (carpoolId: string) => {
    if (
      !confirm(
        "Confirmer l'arrivée à destination ? Vos crédits seront versés quand les passagers auront validé le trajet."
      )
    ) {
      return;
    }

    setActionLoading(carpoolId);
    try {
      const response = await fetch(`/api/carpools/${carpoolId}/complete`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (response.ok) {
        alert(data.data.message);
        // Refresh profile data and user credits
        fetchProfileData();
      } else {
        alert(data.error || "Erreur lors de la finalisation du trajet");
      }
    } catch (error) {
      console.error("Error completing trip:", error);
      alert("Erreur lors de la finalisation du trajet");
    } finally {
      setActionLoading(null);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-surface py-8 px-4 flex items-center justify-center">
        <p className="text-muted-foreground">Chargement...</p>
      </div>
    );
  }

  if (!user || !profileData) {
    return null;
  }

  const bookingStatus = (booking: ProfileBooking) => {
    if (booking.status === "CANCELLED") return { label: "Annulé", tone: "red" as const };
    if (booking.carpool.status === "COMPLETED") return { label: "Terminé", tone: "green" as const };
    if (booking.carpool.status === "IN_PROGRESS")
      return { label: "En cours", tone: "amber" as const };
    if (booking.status === "CONFIRMED") return { label: "Confirmé", tone: "primary" as const };
    return { label: booking.status, tone: "neutral" as const };
  };

  const carpoolStatus = (status: CarpoolStatus) =>
    status === "PENDING"
      ? { label: "À venir", tone: "primary" as const }
      : status === "IN_PROGRESS"
        ? { label: "En cours", tone: "amber" as const }
        : status === "COMPLETED"
          ? { label: "Terminé", tone: "green" as const }
          : { label: "Annulé", tone: "red" as const };

  return (
    <DashboardShell>
      {/* Header */}
      <div className="flex flex-col gap-6 rounded-2xl bg-dark px-6 py-8 text-white md:flex-row md:items-center md:justify-between md:px-10">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-white/10 font-heading text-2xl font-bold text-white">
            {user.pseudo.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-widest text-sky">Mon espace</p>
            <h1 className="text-2xl font-bold text-white md:text-3xl">{user.pseudo}</h1>
            <p className="truncate text-sm text-white/70">
              {ROLE_LABELS[user.role] ?? user.role} · {user.email}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-xl bg-white/10 px-5 py-3">
            <p className="text-xs text-white/70">Mes crédits</p>
            <p className="flex items-center gap-2 font-heading text-2xl font-bold text-white">
              <Coins className="h-5 w-5 text-amber-300" />
              {user.credits}
            </p>
          </div>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="border-white bg-white text-primary hover:bg-white/90 hover:text-primary"
          >
            <Link href="/covoiturages">
              <Search className="h-4 w-4" />
              Chercher un trajet
            </Link>
          </Button>
          {canDrive(user.role) && (
            <Button asChild size="lg" className="bg-white/10 hover:bg-white/20">
              <Link href="/create-carpool">
                <Car className="h-4 w-4" />
                Proposer un trajet
              </Link>
            </Button>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <StatCard icon={Calendar} label="Réservations" value={profileData.bookings.length} />
        <StatCard icon={Car} label="Trajets proposés" value={profileData.carpools.length} />
        <StatCard icon={Star} label="Avis reçus" value={profileData.reviewsCount} tone="amber" />
      </div>

      {/* Trips */}
      <section className="rounded-xl border border-border bg-white p-5 md:p-6">
        <div
          className="mb-5 grid grid-cols-2 rounded-lg bg-surface p-1 sm:inline-grid"
          role="tablist"
          aria-label="Mes trajets"
        >
          {(
            [
              ["bookings", "Mes réservations"],
              ["carpools", "Mes trajets proposés"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              role="tab"
              aria-selected={activeTab === key}
              onClick={() => setActiveTab(key)}
              className={`rounded-md px-4 py-2 text-sm font-medium transition ${
                activeTab === key
                  ? "bg-white text-primary shadow-sm"
                  : "text-muted-foreground hover:text-darker"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {activeTab === "bookings" ? (
          profileData.bookings.length > 0 ? (
            <ul className="space-y-4">
              {profileData.bookings.map((booking) => (
                <li key={booking.id} className="rounded-lg border border-border p-4 md:p-5">
                  <TripHeader
                    departure={booking.carpool.departure}
                    destination={booking.carpool.destination}
                    date={booking.carpool.departureDate}
                    time={booking.carpool.departureTime}
                    badge={bookingStatus(booking)}
                  />
                  <div className="mt-3 flex flex-wrap gap-2">
                    <StatusBadge>
                      <User className="mr-1 h-3.5 w-3.5" />
                      {booking.carpool.driver.pseudo}
                    </StatusBadge>
                    <StatusBadge>
                      <Users className="mr-1 h-3.5 w-3.5" />
                      {booking.seats} place{booking.seats > 1 ? "s" : ""}
                    </StatusBadge>
                    <StatusBadge tone="amber">
                      {booking.seats * booking.carpool.platformPrice} crédits
                    </StatusBadge>
                  </div>
                  {token && booking.status === "CONFIRMED" && (
                    <TripFeedback booking={booking} token={token} onChange={fetchProfileData} />
                  )}
                  <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-4">
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/covoiturages/${booking.carpool.id}`}>
                        Voir le détail
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </Button>
                    {booking.status === "CONFIRMED" && booking.carpool.status === "PENDING" && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-600 hover:bg-surface hover:text-red-700"
                        onClick={() => handleCancelBooking(booking.id)}
                        disabled={actionLoading === booking.id}
                      >
                        {actionLoading === booking.id ? "Annulation..." : "Annuler"}
                      </Button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState icon={Calendar} text="Aucune réservation pour le moment">
              <Button asChild>
                <Link href="/covoiturages">Chercher un trajet</Link>
              </Button>
            </EmptyState>
          )
        ) : profileData.carpools.length > 0 ? (
          <ul className="space-y-4">
            {profileData.carpools.map((carpool) => (
              <li key={carpool.id} className="rounded-lg border border-border p-4 md:p-5">
                <TripHeader
                  departure={carpool.departure}
                  destination={carpool.destination}
                  date={carpool.departureDate}
                  time={carpool.departureTime}
                  badge={carpoolStatus(carpool.status)}
                />
                <div className="mt-3 flex flex-wrap gap-2">
                  <StatusBadge>
                    <Users className="mr-1 h-3.5 w-3.5" />
                    {carpool.availableSeats} place{carpool.availableSeats > 1 ? "s" : ""} libre
                    {carpool.availableSeats > 1 ? "s" : ""}
                  </StatusBadge>
                  <StatusBadge tone="amber">{carpool.platformPrice} crédits / place</StatusBadge>
                </div>
                <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-4">
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/covoiturages/${carpool.id}`}>
                      Voir le détail
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                  {carpool.status === "PENDING" && (
                    <>
                      <Button
                        size="sm"
                        onClick={() => handleStartTrip(carpool.id)}
                        disabled={actionLoading === carpool.id}
                      >
                        {actionLoading === carpool.id ? "Démarrage..." : "Démarrer"}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-600 hover:bg-surface hover:text-red-700"
                        onClick={() => handleCancelCarpool(carpool.id)}
                        disabled={actionLoading === carpool.id}
                      >
                        {actionLoading === carpool.id ? "Annulation..." : "Annuler"}
                      </Button>
                    </>
                  )}
                  {carpool.status === "IN_PROGRESS" && (
                    <Button
                      size="sm"
                      onClick={() => handleCompleteTrip(carpool.id)}
                      disabled={actionLoading === carpool.id}
                    >
                      {actionLoading === carpool.id ? "Finalisation..." : "Arrivée à destination"}
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState icon={Car} text="Aucun trajet proposé pour le moment">
            {canDrive(user.role) && (
              <Button asChild>
                <Link href="/create-carpool">Proposer un trajet</Link>
              </Button>
            )}
          </EmptyState>
        )}
      </section>

      {/* Role, vehicles and preferences (US8) */}
      {token && <DriverSettings token={token} role={user.role} onRoleChange={refreshUser} />}
    </DashboardShell>
  );
}
