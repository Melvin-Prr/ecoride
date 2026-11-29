"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { AlertTriangle, CheckCircle, Star } from "lucide-react";

export interface FeedbackBooking {
  id: string;
  validation: "PENDING" | "VALIDATED" | "REPORTED" | "RESOLVED" | null;
  review: { id: string; rating: number; status: "PENDING" | "APPROVED" | "REJECTED" } | null;
}

interface TripFeedbackProps {
  booking: FeedbackBooking;
  token: string;
  /** Called after a successful action so the page can reload its data. */
  onChange: () => void;
}

const REVIEW_STATUS_LABELS = {
  PENDING: "en attente de validation",
  APPROVED: "publié",
  REJECTED: "refusé par la modération",
};

/**
 * US11: once the driver has marked the trip as arrived, the passenger confirms
 * it went well or reports a problem, then can leave a rating and a review.
 */
export default function TripFeedback({ booking, token, onChange }: TripFeedbackProps) {
  const [mode, setMode] = useState<"choice" | "report">("choice");
  const [comment, setComment] = useState("");
  const [rating, setRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!booking.validation) {
    return null;
  }

  const send = async (url: string, method: string, body: unknown) => {
    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(body),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || Object.values(data.errors || {}).join(" ") || "Une erreur est survenue");
        return;
      }
      alert(data.data.message);
      onChange();
    } catch (e) {
      console.error("Trip feedback error:", e);
      setError("Une erreur est survenue");
    } finally {
      setSubmitting(false);
    }
  };

  if (booking.validation === "PENDING") {
    return (
      <div className="mb-4 rounded-lg border border-blue-200 bg-blue-50 p-4 space-y-3">
        <p className="font-medium text-gray-900">Le trajet est terminé. Comment s&apos;est-il passé ?</p>
        {mode === "choice" ? (
          <div className="flex gap-2 flex-wrap">
            <Button
              size="sm"
              disabled={submitting}
              onClick={() => send(`/api/bookings/${booking.id}/validate`, "PUT", { ok: true })}
            >
              <CheckCircle className="h-4 w-4" />
              Tout s&apos;est bien passé
            </Button>
            <Button size="sm" variant="outline" className="text-red-600" onClick={() => setMode("report")}>
              <AlertTriangle className="h-4 w-4" />
              Signaler un problème
            </Button>
          </div>
        ) : (
          <div className="space-y-2">
            <label htmlFor={`report-${booking.id}`} className="text-sm text-gray-700">
              Décrivez le problème. Un employé contactera le chauffeur avant que ses crédits soient versés.
            </label>
            <textarea
              id={`report-${booking.id}`}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={3}
              maxLength={1000}
              className="w-full rounded-md border border-gray-300 p-2 text-sm bg-white"
            />
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="destructive"
                disabled={submitting}
                onClick={() => send(`/api/bookings/${booking.id}/validate`, "PUT", { ok: false, comment })}
              >
                Envoyer le signalement
              </Button>
              <Button size="sm" variant="outline" onClick={() => setMode("choice")}>
                Retour
              </Button>
            </div>
          </div>
        )}
        {error && <p className="text-sm text-red-600">{error}</p>}
      </div>
    );
  }

  const statusLine =
    booking.validation === "VALIDATED"
      ? "Vous avez confirmé que le trajet s'est bien passé."
      : booking.validation === "REPORTED"
      ? "Problème signalé, en cours de traitement par notre équipe."
      : "Le problème signalé a été traité par notre équipe.";

  return (
    <div className="mb-4 rounded-lg border border-gray-200 bg-gray-50 p-4 space-y-3">
      <p className="text-sm text-gray-700">{statusLine}</p>
      {booking.review ? (
        <p className="text-sm text-gray-700">
          Votre avis ({booking.review.rating}/5) est {REVIEW_STATUS_LABELS[booking.review.status]}.
        </p>
      ) : (
        <div className="space-y-2">
          <p className="font-medium text-gray-900">Laisser un avis sur le chauffeur</p>
          <div className="flex gap-1" role="radiogroup" aria-label="Note">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={rating === value}
                aria-label={`${value} sur 5`}
                onClick={() => setRating(value)}
              >
                <Star
                  className={`h-6 w-6 ${value <= rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}`}
                />
              </button>
            ))}
          </div>
          <textarea
            aria-label="Votre avis"
            placeholder="Votre avis (10 caractères minimum)"
            value={reviewText}
            onChange={(e) => setReviewText(e.target.value)}
            rows={3}
            maxLength={1000}
            className="w-full rounded-md border border-gray-300 p-2 text-sm bg-white"
          />
          <Button
            size="sm"
            disabled={submitting || rating === 0}
            onClick={() => send("/api/reviews", "POST", { bookingId: booking.id, rating, comment: reviewText })}
          >
            Envoyer mon avis
          </Button>
        </div>
      )}
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
