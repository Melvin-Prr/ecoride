"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import {
  DashboardHeader,
  DashboardShell,
  Section,
  StatCard,
  EmptyState,
} from "@/components/dashboard";
import {
  Star,
  CheckCircle,
  XCircle,
  Calendar,
  MapPin,
  User,
  MessageSquare,
  AlertTriangle,
  ArrowRight,
} from "lucide-react";

interface PendingReview {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  reviewer: {
    id: string;
    pseudo: string;
    email: string;
  };
  reviewed: {
    id: string;
    pseudo: string;
    email: string;
  };
  carpool?: {
    id: string;
    departure: string;
    destination: string;
    departureDate: string;
  };
}

interface Incident {
  id: string;
  carpoolId: string;
  comment: string | null;
  reportedAt: string;
  departure: string;
  destination: string;
  departureDate: string;
  departureTime: string;
  arrivalTime: string;
  passenger: { pseudo: string; email: string };
  driver: { pseudo: string; email: string };
}

export default function EmployeePage() {
  const { user, token, loading: authLoading } = useAuth();
  const router = useRouter();
  const [reviews, setReviews] = useState<PendingReview[]>([]);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchPendingReviews = useCallback(async () => {
    try {
      const response = await fetch("/api/reviews/pending", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (response.ok) {
        setReviews(data.data.reviews);
      } else {
        console.error("Failed to load reviews:", data.error);
      }
    } catch (error) {
      console.error("Error fetching reviews:", error);
    } finally {
      setLoading(false);
    }
  }, [token]);

  const fetchIncidents = useCallback(async () => {
    try {
      const response = await fetch("/api/incidents", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (response.ok) {
        setIncidents(data.data.incidents);
      } else {
        console.error("Failed to load incidents:", data.error);
      }
    } catch (error) {
      console.error("Error fetching incidents:", error);
    }
  }, [token]);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
      return;
    }

    if (user && user.role !== "EMPLOYEE" && user.role !== "ADMIN") {
      alert("Accès refusé. Espace réservé aux employés.");
      router.push("/");
      return;
    }

    if (user && token) {
      fetchPendingReviews();
      fetchIncidents();
    }
  }, [user, token, authLoading, router, fetchPendingReviews, fetchIncidents]);

  const handleResolve = async (incidentId: string) => {
    const note = prompt("Comment le problème a-t-il été réglé avec le chauffeur ?");
    if (!note) {
      return;
    }

    setActionLoading(incidentId);
    try {
      const response = await fetch(`/api/incidents/${incidentId}/resolve`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ note }),
      });
      const data = await response.json();
      if (response.ok) {
        alert(data.data.message);
        setIncidents((prev) => prev.filter((i) => i.id !== incidentId));
      } else {
        alert(data.error || "Erreur lors de la clôture du signalement");
      }
    } catch (error) {
      console.error("Error resolving incident:", error);
      alert("Erreur lors de la clôture du signalement");
    } finally {
      setActionLoading(null);
    }
  };

  const handleApprove = async (reviewId: string) => {
    if (!confirm("Approuver cet avis ?")) {
      return;
    }

    setActionLoading(reviewId);
    try {
      const response = await fetch(`/api/reviews/${reviewId}/approve`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (response.ok) {
        alert(data.data.message);
        // Remove from list
        setReviews((prev) => prev.filter((r) => r.id !== reviewId));
      } else {
        alert(data.error || "Erreur lors de l'approbation");
      }
    } catch (error) {
      console.error("Error approving review:", error);
      alert("Erreur lors de l'approbation");
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (reviewId: string) => {
    if (!confirm("Rejeter cet avis ?")) {
      return;
    }

    setActionLoading(reviewId);
    try {
      const response = await fetch(`/api/reviews/${reviewId}/reject`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (response.ok) {
        alert(data.data.message);
        // Remove from list
        setReviews((prev) => prev.filter((r) => r.id !== reviewId));
      } else {
        alert(data.error || "Erreur lors du rejet");
      }
    } catch (error) {
      console.error("Error rejecting review:", error);
      alert("Erreur lors du rejet");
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

  if (!user || (user.role !== "EMPLOYEE" && user.role !== "ADMIN")) {
    return null;
  }

  return (
    <DashboardShell>
      <DashboardHeader
        eyebrow="Espace employé"
        title={`Bonjour ${user.pseudo}`}
        subtitle="Modérez les avis des passagers et suivez les trajets qui se sont mal passés."
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <StatCard icon={MessageSquare} label="Avis en attente" value={reviews.length} />
        <StatCard
          icon={AlertTriangle}
          label="Trajets signalés"
          value={incidents.length}
          tone="red"
        />
      </div>

      {/* Reported trips (US12) */}
      <Section icon={AlertTriangle} title="Trajets qui se sont mal passés">
        {incidents.length > 0 ? (
          <ul className="space-y-4">
            {incidents.map((incident) => (
              <li key={incident.id} className="rounded-lg border border-border p-4 md:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="flex items-center gap-2 font-heading text-lg font-semibold text-darker">
                      {incident.departure}
                      <ArrowRight className="h-4 w-4 text-muted-foreground" />
                      {incident.destination}
                    </p>
                    <p className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      {new Date(incident.departureDate).toLocaleDateString("fr-FR")} ·{" "}
                      {incident.departureTime} → {incident.arrivalTime}
                    </p>
                  </div>
                  <span className="rounded-full border border-border px-2.5 py-1 text-xs font-medium text-muted-foreground">
                    Signalé le {new Date(incident.reportedAt).toLocaleDateString("fr-FR")}
                  </span>
                </div>
                <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                  <p className="flex items-center gap-2 text-muted-foreground">
                    <User className="h-4 w-4 shrink-0" />
                    <span>
                      <span className="font-medium text-darker">Passager :</span>{" "}
                      {incident.passenger.pseudo} · {incident.passenger.email}
                    </span>
                  </p>
                  <p className="flex items-center gap-2 text-muted-foreground">
                    <User className="h-4 w-4 shrink-0" />
                    <span>
                      <span className="font-medium text-darker">Chauffeur :</span>{" "}
                      {incident.driver.pseudo} · {incident.driver.email}
                    </span>
                  </p>
                </div>
                {incident.comment && (
                  <p className="mt-4 rounded-lg bg-surface p-3 text-sm text-darker">
                    « {incident.comment} »
                  </p>
                )}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                  <p className="text-xs text-muted-foreground">Trajet n° {incident.carpoolId}</p>
                  <Button
                    size="sm"
                    onClick={() => handleResolve(incident.id)}
                    disabled={actionLoading === incident.id}
                  >
                    <CheckCircle className="h-4 w-4" />
                    {actionLoading === incident.id ? "Traitement..." : "Marquer comme réglé"}
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState icon={AlertTriangle} text="Aucun trajet signalé" />
        )}
      </Section>

      {/* Pending Reviews */}
      <Section icon={MessageSquare} title="Avis à modérer">
        {reviews.length > 0 ? (
          <ul className="space-y-4">
            {reviews.map((review) => (
              <li key={review.id} className="rounded-lg border border-border p-4 md:p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-1" aria-label={`${review.rating} sur 5`}>
                    {[...new Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${i < review.rating ? "fill-amber-400 text-amber-400" : "text-border"}`}
                      />
                    ))}
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {new Date(review.createdAt).toLocaleDateString("fr-FR", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </span>
                </div>
                <p className="mt-3 text-darker">« {review.comment} »</p>

                <div className="mt-4 grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
                  <p className="flex items-center gap-2">
                    <User className="h-4 w-4 shrink-0" />
                    <span>
                      <span className="font-medium text-darker">{review.reviewer.pseudo}</span> a
                      évalué{" "}
                      <span className="font-medium text-darker">{review.reviewed.pseudo}</span>
                    </span>
                  </p>
                  {review.carpool && (
                    <p className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 shrink-0" />
                      {review.carpool.departure} → {review.carpool.destination} ·{" "}
                      {new Date(review.carpool.departureDate).toLocaleDateString("fr-FR")}
                    </p>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-4">
                  <Button
                    size="sm"
                    onClick={() => handleApprove(review.id)}
                    disabled={actionLoading === review.id}
                  >
                    <CheckCircle className="h-4 w-4" />
                    {actionLoading === review.id ? "Traitement..." : "Approuver"}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-red-600 hover:text-red-700"
                    onClick={() => handleReject(review.id)}
                    disabled={actionLoading === review.id}
                  >
                    <XCircle className="h-4 w-4" />
                    {actionLoading === review.id ? "Traitement..." : "Rejeter"}
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState icon={MessageSquare} text="Aucun avis en attente de modération" />
        )}
      </Section>
    </DashboardShell>
  );
}
