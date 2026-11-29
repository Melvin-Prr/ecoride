"use client";

import { useState, useEffect, useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import CarpoolCard from "@/components/CarpoolCard";
import FilterPanel, { CarpoolFilters, DEFAULT_FILTERS } from "@/components/FilterPanel";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { MapPin, Calendar, Search, AlertCircle } from "lucide-react";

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

function CarpoolsContent() {
  const searchParams = useSearchParams();
  const [departure, setDeparture] = useState(searchParams.get("from") || "");
  const [destination, setDestination] = useState(searchParams.get("to") || "");
  const [date, setDate] = useState(searchParams.get("date") || "");
  const [carpools, setCarpools] = useState<CarpoolResult[]>([]);
  const [filters, setFilters] = useState<CarpoolFilters>(DEFAULT_FILTERS);
  const filteredCarpools = useMemo(() => applyFilters(carpools, filters), [carpools, filters]);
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

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch(departure, destination, date);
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
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="container mx-auto max-w-6xl">
        {/* Search Form */}
        <Card className="mb-8 shadow-lg">
          <CardContent className="pt-6">
            <h1 className="text-3xl font-bold text-gray-900 mb-6">
              Rechercher un covoiturage
            </h1>

            <form onSubmit={handleSearch} className="space-y-4">
              <div className="grid md:grid-cols-3 gap-4">
                {/* Departure */}
                <div className="space-y-2">
                  <label htmlFor="departure" className="text-sm font-medium text-gray-700">
                    Départ
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                    <Input
                      id="departure"
                      type="text"
                      placeholder="Ville de départ"
                      value={departure}
                      onChange={(e) => setDeparture(e.target.value)}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                {/* Destination */}
                <div className="space-y-2">
                  <label htmlFor="destination" className="text-sm font-medium text-gray-700">
                    Arrivée
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                    <Input
                      id="destination"
                      type="text"
                      placeholder="Ville d'arrivée"
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                {/* Date */}
                <div className="space-y-2">
                  <label htmlFor="date" className="text-sm font-medium text-gray-700">
                    Date
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                    <Input
                      id="date"
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>
              </div>

              <Button
                type="submit"
                className="w-full md:w-auto"
                disabled={loading}
              >
                <Search className="h-5 w-5 mr-2" />
                {loading ? "Recherche..." : "Rechercher"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Results */}
        {searched && (
          <div className="grid lg:grid-cols-4 gap-6">
            {carpools.length > 0 && (
              <aside className="lg:col-span-1">
                <FilterPanel filters={filters} onFilterChange={setFilters} />
              </aside>
            )}

            <div className={carpools.length > 0 ? "lg:col-span-3" : "lg:col-span-4"}>
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900">
                  {filteredCarpools.length > 0
                    ? `${filteredCarpools.length} ${filteredCarpools.length > 1 ? "covoiturages trouvés" : "covoiturage trouvé"}`
                    : "Aucun covoiturage trouvé"}
                </h2>
                {carpools.length > filteredCarpools.length && (
                  <p className="text-sm text-gray-600">
                    {carpools.length - filteredCarpools.length} trajet
                    {carpools.length - filteredCarpools.length > 1 ? "s masqués" : " masqué"} par les filtres
                  </p>
                )}
              </div>

              {filteredCarpools.length > 0 ? (
                <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {filteredCarpools.map((carpool) => (
                    <CarpoolCard key={carpool.id} {...carpool} />
                  ))}
                </div>
              ) : carpools.length > 0 ? (
                <Card className="border-orange-200 bg-orange-50">
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-4">
                      <AlertCircle className="h-6 w-6 text-orange-600 shrink-0 mt-1" />
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-2">Aucun trajet ne correspond à vos filtres</h3>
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
                        <h3 className="font-semibold text-gray-900 mb-2">
                          Aucun covoiturage disponible pour cette recherche
                        </h3>
                        <p className="text-gray-600 mb-4">
                          Nous n&apos;avons trouvé aucun trajet correspondant à vos critères pour cette
                          date.
                        </p>
                        {suggestedDate && (
                          <div className="space-y-3">
                            <p className="text-sm text-gray-700">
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
            <p className="text-gray-500">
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
