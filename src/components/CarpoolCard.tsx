import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Star, Leaf, Users, ArrowRight, Calendar } from "lucide-react";

interface CarpoolCardProps {
  id: string;
  departure: string;
  destination: string;
  departureDate: string;
  departureTime: string;
  arrivalTime: string;
  availableSeats: number;
  platformPrice: number;
  durationMinutes?: number | null;
  driver: {
    pseudo: string;
    rating?: number;
  };
  vehicle: {
    energyType: string;
  };
}

function formatDuration(minutes?: number | null) {
  if (!minutes || minutes <= 0) return null;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h}h${m > 0 ? String(m).padStart(2, "0") : ""}`;
}

export default function CarpoolCard({
  id,
  departure,
  destination,
  departureDate,
  departureTime,
  arrivalTime,
  availableSeats,
  platformPrice,
  durationMinutes,
  driver,
  vehicle,
}: CarpoolCardProps) {
  const isEco = vehicle.energyType === "ELECTRIC";
  const duration = formatDuration(durationMinutes);
  const formattedDate = new Date(departureDate).toLocaleDateString("fr-FR", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });

  return (
    <article className="rounded-xl border border-border bg-white p-4 shadow-sm transition-shadow hover:shadow-md md:p-6">
      {/* Route & price */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-1 items-center gap-3 md:gap-4">
          <div>
            <p className="font-heading text-lg font-semibold text-darker">{departureTime}</p>
            <p className="text-sm text-muted-foreground">{departure}</p>
          </div>
          <div className="flex min-w-12 flex-1 flex-col items-center md:max-w-40">
            {duration && <span className="text-xs font-medium text-muted-foreground">{duration}</span>}
            <div className="flex w-full items-center" aria-hidden="true">
              <span className="h-2 w-2 shrink-0 rounded-full bg-primary" />
              <span className="h-0.5 flex-1 bg-border" />
              <span className="h-2 w-2 shrink-0 rounded-full bg-primary" />
            </div>
          </div>
          <div>
            <p className="font-heading text-lg font-semibold text-darker">{arrivalTime}</p>
            <p className="text-sm text-muted-foreground">{destination}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="font-heading text-2xl font-bold text-darker">{platformPrice}</p>
          <p className="text-xs text-muted-foreground">crédits / place</p>
        </div>
      </div>

      <div className="my-4 h-px bg-border" />

      {/* Driver, badges, action */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-surface font-semibold text-darker">
            {driver.pseudo.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-medium text-darker">{driver.pseudo}</p>
            {driver.rating ? (
              <p className="flex items-center gap-1 text-xs text-muted-foreground">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                {driver.rating.toFixed(1)}
              </p>
            ) : (
              <p className="text-xs text-muted-foreground">Nouveau conducteur</p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isEco && (
            <span className="inline-flex items-center gap-1 rounded-full border border-border px-2.5 py-1 text-xs font-medium text-darker">
              <Leaf className="h-3.5 w-3.5" />
              Trajet éco
            </span>
          )}
          <span className="inline-flex items-center gap-1 rounded-full bg-surface px-2.5 py-1 text-xs font-medium text-dark">
            <Users className="h-3.5 w-3.5" />
            {availableSeats} {availableSeats > 1 ? "places" : "place"}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-surface px-2.5 py-1 text-xs font-medium text-dark">
            <Calendar className="h-3.5 w-3.5" />
            {formattedDate}
          </span>
          <Button asChild size="sm" className="w-full sm:w-auto">
            <Link href={`/covoiturages/${id}`}>
              Voir le détail
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </article>
  );
}
