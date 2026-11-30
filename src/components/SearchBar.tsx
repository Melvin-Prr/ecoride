"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Search, MapPin, CircleDot, Calendar } from "lucide-react";

interface SearchBarProps {
  initialFrom?: string;
  initialTo?: string;
  initialDate?: string;
  loading?: boolean;
  /** When set, the search runs in place instead of opening the results page. */
  onSearch?: (from: string, to: string, date: string) => void;
}

const fieldClass =
  "h-12 w-full rounded-md border border-transparent bg-surface pl-10 pr-3 text-sm text-darker placeholder:text-muted-foreground outline-none transition focus:border-ring focus:bg-white focus:ring-[3px] focus:ring-ring/30";

export default function SearchBar({
  initialFrom = "",
  initialTo = "",
  initialDate = "",
  loading = false,
  onSearch,
}: SearchBarProps) {
  const router = useRouter();
  const [departure, setDeparture] = useState(initialFrom);
  const [destination, setDestination] = useState(initialTo);
  const [date, setDate] = useState(initialDate);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const from = departure.trim();
    const to = destination.trim();
    if (!from || !to || !date) return;

    if (onSearch) {
      onSearch(from, to, date);
      return;
    }

    const params = new URLSearchParams({ from, to, date });
    router.push(`/covoiturages?${params.toString()}`);
  };

  return (
    <form
      onSubmit={handleSearch}
      role="search"
      aria-label="Rechercher un covoiturage"
      className="grid w-full gap-2 rounded-xl bg-white p-2 shadow-lg ring-1 ring-black/5 md:grid-cols-[1fr_1fr_1fr_auto]"
    >
      <div className="relative">
        <label htmlFor="search-departure" className="sr-only">
          Ville de départ
        </label>
        <CircleDot className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-primary" />
        <input
          id="search-departure"
          type="text"
          placeholder="Départ"
          value={departure}
          onChange={(e) => setDeparture(e.target.value)}
          className={fieldClass}
          autoComplete="address-level2"
          required
        />
      </div>

      <div className="relative">
        <label htmlFor="search-destination" className="sr-only">
          Ville d&apos;arrivée
        </label>
        <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-primary" />
        <input
          id="search-destination"
          type="text"
          placeholder="Arrivée"
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
          className={fieldClass}
          autoComplete="address-level2"
          required
        />
      </div>

      <div className="relative">
        <label htmlFor="search-date" className="sr-only">
          Date du trajet
        </label>
        <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-primary" />
        <input
          id="search-date"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className={fieldClass}
          min={new Date().toISOString().split("T")[0]}
          required
        />
      </div>

      <Button type="submit" size="lg" className="h-12 px-6" disabled={loading}>
        <Search className="h-4 w-4" />
        {loading ? "Recherche..." : "Rechercher"}
      </Button>
    </form>
  );
}
