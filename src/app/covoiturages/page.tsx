"use client";

import { useState, useEffect, useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import CarpoolCard from "@/components/CarpoolCard";
import FilterPanel, { CarpoolFilters, DEFAULT_FILTERS } from "@/components/FilterPanel";
import SearchBar from "@/components/SearchBar";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertCircle, SlidersHorizontal, TrendingUp, Star, Wallet, Timer } from "lucide-react";

interface CarpoolResult {
  id: string;
  departure: string;
  destination: string;
  departureDate: string;
  departureTime: string;
  arrivalTime: string;
  availableSeats: number;
  platformPrice: number;
  durationMinutes: number | null;
  driver: { pseudo: string; rating?: number };
  vehicle: { energyType: string };
}

/** US4: keep only the trips that match every active filter. */
function applyFilters(carpools: CarpoolResult[], filters: CarpoolFilters): CarpoolResult[] {
  return carpools.filter((carpool) => {
    if (filters.ecoOnly && carpool.vehicle.energyType !== "ELECTRIC") {
      return false;
    }
    if (carpool.platformPrice > filters.maxPrice) {
      return false;
    }
    if (carpool.durationMinutes !== null && carpool.durationMinutes > filters.maxDuration) {
      return false;
    }
    if (filters.minRating > 0 && (carpool.driver.rating ?? 0) < filters.minRating) {
      return false;
    }
    return true;
  });
}

type SortKey = "relevance" | "rating" | "price" | "duration";

const SORT_OPTIONS: { value: SortKey; label: string; icon: typeof Star }[] = [
  { value: "relevance", label: "Pertinence", icon: TrendingUp },
  { value: "rating", label: "Meilleure note", icon: Star },
  { value: "price", label: "Prix le plus bas", icon: Wallet },
  { value: "duration", label: "Trajet le plus court", icon: Timer },
];

function sortCarpools(carpools: CarpoolResult[], sort: SortKey): CarpoolResult[] {
  if (sort === "relevance") return carpools;
  const sorted = [...carpools];
  if (sort === "rating") sorted.sort((a, b) => (b.driver.rating ?? 0) - (a.driver.rating ?? 0));
  if (sort === "price") sorted.sort((a, b) => a.platformPrice - b.platformPrice);
  if (sort === "duration")
    sorted.sort((a, b) => (a.durationMinutes ?? Infinity) - (b.durationMinutes ?? Infinity));
  return sorted;
}

function CarpoolsContent() {
  const searchParams = useSearchParams();
  const [departure, setDeparture] = useState(searchParams.get("from") || "");
  const [destination, setDestination] = useState(searchParams.get("to") || "");
  const [date, setDate] = useState(searchParams.get("date") || "");
  const [carpools, setCarpools] = useState<CarpoolResult[]>([]);
  const [filters, setFilters] = useState<CarpoolFilters>(DEFAULT_FILTERS);
  const filteredCarpools = useMemo(() => applyFilters(carpools, filters), [carpools, filters]);
  const [sort, setSort] = useState<SortKey>("relevance");
  const sortedCarpools = useMemo(() => sortCarpools(filteredCarpools, sort), [filteredCarpools, sort]);
  const [showFilters, setShowFilters] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [suggestedDate, setSuggestedDate] = useState<string | null>(null);

  const runSearch = async (from: string, to: string, searchDate: string) => {
    setSearched(true);
    setSuggestedDate(null);

    // Validation
    if (!from || !to || !searchDate) {
      alert("Veuillez remplir tous les champs");
      return;
    }

    setLoading(true);
    setDate(searchDate);

    try {
      const params = new URLSearchParams({ from, to, date: searchDate });

      const response = await fetch(`/api/carpools/search?${params}`);
      const data = await response.json();

      if (response.ok) {
        setCarpools(data.data.carpools);
        if (data.data.suggestion?.alternativeDate) {
          setSuggestedDate(data.data.suggestion.alternativeDate);
        }
      } else {
        console.error("Search error:", data.error);
        setCarpools([]);
      }
    } catch (error) {
      console.error("Search failed:", error);
      setCarpools([]);
    } finally {
      setLoading(false);
    }
  };

  // Auto-search once if URL params are present
  const initialFrom = searchParams.get("from");
  const initialTo = searchParams.get("to");
  const initialDate = searchParams.get("date");
  const [autoSearched, setAutoSearched] = useState(false);
  useEffect(() => {
    if (!autoSearched && initialFrom && initialTo && initialDate) {
      setAutoSearched(true);
      runSearch(initialFrom, initialTo, initialDate);
    }
  }, [autoSearched, initialFrom, initialTo, initialDate]);

  return (
    <div className="min-h-screen bg-surface pb-12">
      {/* Search band */}
      <div className="border-b border-border bg-white px-4 py-6">
        <div className="mx-auto max-w-6xl">
          <h1 className="mb-4 text-2xl font-semibold text-darker md:text-3xl">
            Rechercher un covoiturage
          </h1>
          <SearchBar
            key={`${departure}|${destination}|${date}`}
            initialFrom={departure}
            initialTo={destination}
            initialDate={date}
            loading={loading}
            onSearch={(from, to, searchDate) => {
              setDeparture(from);
              setDestination(to);
              runSearch(from, to, searchDate);
            }}
          />
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 pt-8">
        {/* Results */}
        {searched && (
          <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
            {carpools.length > 0 && (
              <aside className="space-y-4">
                <div className="flex items-center justify-between gap-3 lg:block">
                  <p className="font-heading text-lg font-semibold text-darker">
                    {filteredCarpools.length}{" "}
                    {filteredCarpools.length > 1 ? "trajets disponibles" : "trajet disponible"}
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="lg:hidden"
                    onClick={() => setShowFilters((v) => !v)}
                    aria-expanded={showFilters}
                    aria-controls="filters-panel"
                  >
                    <SlidersHorizontal className="h-4 w-4" />
                    Filtres
                  </Button>
                </div>

                <div className="rounded-xl border border-border bg-white p-2">
                  <p className="px-3 pb-1 pt-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Trier par
                  </p>
                  <div className="grid grid-cols-2 gap-1 lg:grid-cols-1" role="radiogroup" aria-label="Trier les trajets">
                    {SORT_OPTIONS.map(({ value, label, icon: Icon }) => (
                      <button
                        key={value}
                        type="button"
                        role="radio"
                        aria-checked={sort === value}
                        onClick={() => setSort(value)}
                        className={`flex items-center gap-2 rounded-md px-3 py-2 text-left text-sm transition ${
                          sort === value
                            ? "bg-accent font-medium text-primary"
                            : "text-muted-foreground hover:bg-surface hover:text-darker"
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div id="filters-panel" className={showFilters ? "block" : "hidden lg:block"}>
                  <FilterPanel filters={filters} onFilterChange={setFilters} />
                </div>
              </aside>
            )}

            <div className={carpools.length > 0 ? "" : "lg:col-span-2"}>
              {carpools.length > filteredCarpools.length && (
                <p className="mb-4 text-sm text-muted-foreground">
                  {carpools.length - filteredCarpools.length} trajet
                  {carpools.length - filteredCarpools.length > 1 ? "s masqués" : " masqué"} par les filtres
                </p>
              )}

              {filteredCarpools.length > 0 ? (
                <div className="space-y-4">
                  {sortedCarpools.map((carpool) => (
                    <CarpoolCard key={carpool.id} {...carpool} />
                  ))}
                </div>
              ) : carpools.length > 0 ? (
                <Card className="border-orange-200 bg-orange-50">
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-4">
                      <AlertCircle className="h-6 w-6 text-orange-600 shrink-0 mt-1" />
                      <div>
                        <h3 className="font-semibold text-darker mb-2">Aucun trajet ne correspond à vos filtres</h3>
                        <Button variant="outline" size="sm" onClick={() => setFilters(DEFAULT_FILTERS)}>
                          Réinitialiser les filtres
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <Card className="border-orange-200 bg-orange-50">
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-4">
                      <AlertCircle className="h-6 w-6 text-orange-600 shrink-0 mt-1" />
                      <div>
                        <h3 className="font-semibold text-darker mb-2">
                          Aucun covoiturage disponible pour cette recherche
                        </h3>
                        <p className="text-muted-foreground mb-4">
                          Nous n&apos;avons trouvé aucun trajet correspondant à vos critères pour cette
                          date.
                        </p>
                        {suggestedDate && (
                          <div className="space-y-3">
                            <p className="text-sm text-darker">
                              <strong>Suggestion :</strong> le prochain trajet disponible est le{" "}
                              {new Date(suggestedDate).toLocaleDateString("fr-FR", {
                                weekday: "long",
                                day: "numeric",
                                month: "long",
                              })}
                              .
                            </p>
                            <Button size="sm" onClick={() => runSearch(departure, destination, suggestedDate)}>
                              Voir les trajets de cette date
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        )}

        {!searched && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">
              Utilisez le formulaire ci-dessus pour rechercher un covoiturage
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function CarpoolsPage() {
  return (
    <Suspense fallback={null}>
      <CarpoolsContent />
    </Suspense>
  );
}
