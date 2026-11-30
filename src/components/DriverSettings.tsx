"use client";

import { useCallback, useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { ROLE_LABELS, SELF_SELECTABLE_ROLES, canDrive } from "@/lib/roles";
import { Car, Cigarette, Dog, MessageCircle, Music, Plus, Trash2, UserCog, X } from "lucide-react";

interface Vehicle {
  id: string;
  licensePlate: string;
  firstRegistrationDate: string;
  brand: string;
  model: string;
  color: string;
  energyType: "ELECTRIC" | "HYBRID" | "GASOLINE" | "DIESEL";
  seats: number;
}

interface Preferences {
  smokingAllowed: boolean;
  petsAllowed: boolean;
  musicAllowed: boolean;
  talkingAllowed: boolean;
  customPreferences: string[];
}

const ENERGY_LABELS: Record<Vehicle["energyType"], string> = {
  ELECTRIC: "Électrique",
  HYBRID: "Hybride",
  GASOLINE: "Essence",
  DIESEL: "Diesel",
};

const EMPTY_VEHICLE = {
  licensePlate: "",
  firstRegistrationDate: "",
  brand: "",
  model: "",
  color: "",
  energyType: "ELECTRIC" as Vehicle["energyType"],
  seats: 4,
};

const DEFAULT_PREFERENCES: Preferences = {
  smokingAllowed: false,
  petsAllowed: false,
  musicAllowed: true,
  talkingAllowed: true,
  customPreferences: [],
};

interface DriverSettingsProps {
  token: string;
  role: string;
  /** Called after the role was saved, so the page can refresh the signed-in user. */
  onRoleChange: () => Promise<void> | void;
}

/**
 * US8: lets a user choose to be passenger, driver or both, and lets drivers
 * manage their vehicles and trip preferences.
 */
export default function DriverSettings({ token, role, onRoleChange }: DriverSettingsProps) {
  const [selectedRole, setSelectedRole] = useState(role);
  const [savingRole, setSavingRole] = useState(false);
  const [roleMessage, setRoleMessage] = useState<string | null>(null);

  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [showVehicleForm, setShowVehicleForm] = useState(false);
  const [vehicleForm, setVehicleForm] = useState(EMPTY_VEHICLE);
  const [vehicleErrors, setVehicleErrors] = useState<Record<string, string>>({});
  const [savingVehicle, setSavingVehicle] = useState(false);

  const [preferences, setPreferences] = useState<Preferences>(DEFAULT_PREFERENCES);
  const [newPreference, setNewPreference] = useState("");
  const [savingPreferences, setSavingPreferences] = useState(false);
  const [preferencesMessage, setPreferencesMessage] = useState<string | null>(null);

  const isSelfSelectable = (SELF_SELECTABLE_ROLES as readonly string[]).includes(role);
  const isDriver = canDrive(role);

  useEffect(() => {
    setSelectedRole(role);
  }, [role]);

  const authHeaders = useCallback(
    () => ({ "Content-Type": "application/json", Authorization: `Bearer ${token}` }),
    [token]
  );

  const loadDriverData = useCallback(async () => {
    try {
      const [vehiclesRes, preferencesRes] = await Promise.all([
        fetch("/api/users/vehicles", { headers: authHeaders() }),
        fetch("/api/users/preferences", { headers: authHeaders() }),
      ]);
      if (vehiclesRes.ok) {
        const data = await vehiclesRes.json();
        setVehicles(data.data);
      }
      if (preferencesRes.ok) {
        const data = await preferencesRes.json();
        if (data.data) {
          setPreferences({ ...DEFAULT_PREFERENCES, ...data.data });
        }
      }
    } catch (error) {
      console.error("Error loading driver data:", error);
    }
  }, [authHeaders]);

  useEffect(() => {
    if (isDriver) {
      loadDriverData();
    }
  }, [isDriver, loadDriverData]);

  if (!isSelfSelectable) {
    return null;
  }

  const saveRole = async () => {
    setSavingRole(true);
    setRoleMessage(null);
    try {
      const response = await fetch("/api/users/profile", {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify({ role: selectedRole }),
      });
      const data = await response.json();
      if (response.ok) {
        setRoleMessage("Rôle mis à jour.");
        await onRoleChange();
      } else {
        setRoleMessage(data.error || "Erreur lors de la mise à jour du rôle");
      }
    } catch (error) {
      console.error("Error saving role:", error);
      setRoleMessage("Erreur lors de la mise à jour du rôle");
    } finally {
      setSavingRole(false);
    }
  };

  const addVehicle = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSavingVehicle(true);
    setVehicleErrors({});
    try {
      const response = await fetch("/api/users/vehicles", {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify(vehicleForm),
      });
      const data = await response.json();
      if (response.ok) {
        setVehicles((prev) => [data.data, ...prev]);
        setVehicleForm(EMPTY_VEHICLE);
        setShowVehicleForm(false);
      } else {
        setVehicleErrors(data.errors || { general: data.error || "Erreur lors de l'ajout du véhicule" });
      }
    } catch (error) {
      console.error("Error adding vehicle:", error);
      setVehicleErrors({ general: "Erreur lors de l'ajout du véhicule" });
    } finally {
      setSavingVehicle(false);
    }
  };

  const deleteVehicle = async (vehicle: Vehicle) => {
    if (!confirm(`Supprimer le véhicule ${vehicle.brand} ${vehicle.model} (${vehicle.licensePlate}) ?`)) {
      return;
    }
    try {
      const response = await fetch(`/api/users/vehicles/${vehicle.id}`, {
        method: "DELETE",
        headers: authHeaders(),
      });
      const data = await response.json();
      if (response.ok) {
        setVehicles((prev) => prev.filter((v) => v.id !== vehicle.id));
      } else {
        alert(data.error || "Erreur lors de la suppression du véhicule");
      }
    } catch (error) {
      console.error("Error deleting vehicle:", error);
      alert("Erreur lors de la suppression du véhicule");
    }
  };

  const addCustomPreference = () => {
    const value = newPreference.trim();
    if (!value || preferences.customPreferences.includes(value)) {
      return;
    }
    setPreferences((prev) => ({ ...prev, customPreferences: [...prev.customPreferences, value] }));
    setNewPreference("");
  };

  const removeCustomPreference = (value: string) => {
    setPreferences((prev) => ({
      ...prev,
      customPreferences: prev.customPreferences.filter((p) => p !== value),
    }));
  };

  const savePreferences = async () => {
    setSavingPreferences(true);
    setPreferencesMessage(null);
    try {
      const response = await fetch("/api/users/preferences", {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify(preferences),
      });
      const data = await response.json();
      if (response.ok) {
        setPreferences({ ...DEFAULT_PREFERENCES, ...data.data });
        setPreferencesMessage("Préférences enregistrées.");
      } else {
        setPreferencesMessage(data.error || "Erreur lors de l'enregistrement des préférences");
      }
    } catch (error) {
      console.error("Error saving preferences:", error);
      setPreferencesMessage("Erreur lors de l'enregistrement des préférences");
    } finally {
      setSavingPreferences(false);
    }
  };

  const fieldError = (name: string) =>
    vehicleErrors[name] ? <p className="text-sm text-red-600">{vehicleErrors[name]}</p> : null;

  const booleanPreferences: Array<{
    key: keyof Omit<Preferences, "customPreferences">;
    label: string;
    icon: React.ReactNode;
  }> = [
    { key: "smokingAllowed", label: "Fumeurs acceptés", icon: <Cigarette className="h-5 w-5 text-muted-foreground" /> },
    { key: "petsAllowed", label: "Animaux acceptés", icon: <Dog className="h-5 w-5 text-muted-foreground" /> },
    { key: "musicAllowed", label: "Musique autorisée", icon: <Music className="h-5 w-5 text-muted-foreground" /> },
    { key: "talkingAllowed", label: "Discussion bienvenue", icon: <MessageCircle className="h-5 w-5 text-muted-foreground" /> },
  ];

  return (
    <div className="space-y-6">
      {/* Role */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <UserCog className="h-5 w-5 text-primary" />
            Mon rôle
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid sm:grid-cols-3 gap-3" role="radiogroup" aria-label="Rôle">
            {SELF_SELECTABLE_ROLES.map((value) => (
              <label
                key={value}
                className={`flex items-center gap-2 rounded-lg border p-3 cursor-pointer transition ${
                  selectedRole === value ? "border-primary bg-primary/5" : "border-border hover:border-border"
                }`}
              >
                <input
                  type="radio"
                  name="role"
                  value={value}
                  checked={selectedRole === value}
                  onChange={() => setSelectedRole(value)}
                  className="accent-primary"
                />
                <span className="text-sm font-medium">{ROLE_LABELS[value]}</span>
              </label>
            ))}
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <Button onClick={saveRole} disabled={savingRole || selectedRole === role}>
              {savingRole ? "Enregistrement..." : "Enregistrer mon rôle"}
            </Button>
            {roleMessage && <p className="text-sm text-muted-foreground">{roleMessage}</p>}
          </div>
          {canDrive(selectedRole) && !isDriver && (
            <p className="text-sm text-muted-foreground">
              Une fois enregistré, vous pourrez ajouter votre véhicule et vos préférences.
            </p>
          )}
        </CardContent>
      </Card>

      {isDriver && (
        <>
          {/* Vehicles */}
          <Card id="vehicules">
            <CardHeader>
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Car className="h-5 w-5 text-primary" />
                  Mes véhicules
                </CardTitle>
                {!showVehicleForm && (
                  <Button size="sm" onClick={() => setShowVehicleForm(true)}>
                    <Plus className="h-4 w-4" />
                    Ajouter un véhicule
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {vehicles.length === 0 && !showVehicleForm && (
                <p className="text-sm text-orange-700 bg-orange-50 rounded-lg p-3">
                  Ajoutez au moins un véhicule pour pouvoir proposer un trajet.
                </p>
              )}

              {vehicles.map((vehicle) => (
                <div
                  key={vehicle.id}
                  className="flex items-start justify-between gap-3 rounded-lg border border-border p-3"
                >
                  <div className="text-sm">
                    <p className="font-semibold text-darker">
                      {vehicle.brand} {vehicle.model} · {vehicle.color}
                    </p>
                    <p className="text-muted-foreground">
                      {vehicle.licensePlate} · {ENERGY_LABELS[vehicle.energyType]} · {vehicle.seats} places
                    </p>
                    <p className="text-muted-foreground">
                      1re immatriculation : {new Date(vehicle.firstRegistrationDate).toLocaleDateString("fr-FR")}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Supprimer ${vehicle.brand} ${vehicle.model}`}
                    onClick={() => deleteVehicle(vehicle)}
                  >
                    <Trash2 className="h-4 w-4 text-red-600" />
                  </Button>
                </div>
              ))}

              {showVehicleForm && (
                <form onSubmit={addVehicle} className="space-y-4 rounded-lg border border-border p-4">
                  {vehicleErrors.general && <p className="text-sm text-red-600">{vehicleErrors.general}</p>}
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="licensePlate">Plaque d&apos;immatriculation *</Label>
                      <Input
                        id="licensePlate"
                        placeholder="AB-123-CD"
                        value={vehicleForm.licensePlate}
                        onChange={(e) => setVehicleForm({ ...vehicleForm, licensePlate: e.target.value })}
                      />
                      {fieldError("licensePlate")}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="firstRegistrationDate">Date de première immatriculation *</Label>
                      <Input
                        id="firstRegistrationDate"
                        type="date"
                        max={new Date().toISOString().split("T")[0]}
                        value={vehicleForm.firstRegistrationDate}
                        onChange={(e) => setVehicleForm({ ...vehicleForm, firstRegistrationDate: e.target.value })}
                      />
                      {fieldError("firstRegistrationDate")}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="brand">Marque *</Label>
                      <Input
                        id="brand"
                        placeholder="Renault"
                        value={vehicleForm.brand}
                        onChange={(e) => setVehicleForm({ ...vehicleForm, brand: e.target.value })}
                      />
                      {fieldError("brand")}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="model">Modèle *</Label>
                      <Input
                        id="model"
                        placeholder="Zoe"
                        value={vehicleForm.model}
                        onChange={(e) => setVehicleForm({ ...vehicleForm, model: e.target.value })}
                      />
                      {fieldError("model")}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="color">Couleur *</Label>
                      <Input
                        id="color"
                        placeholder="Bleu"
                        value={vehicleForm.color}
                        onChange={(e) => setVehicleForm({ ...vehicleForm, color: e.target.value })}
                      />
                      {fieldError("color")}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="energyType">Énergie *</Label>
                      <select
                        id="energyType"
                        value={vehicleForm.energyType}
                        onChange={(e) =>
                          setVehicleForm({ ...vehicleForm, energyType: e.target.value as Vehicle["energyType"] })
                        }
                        className="w-full h-9 px-3 border border-border rounded-md bg-white text-sm"
                      >
                        {Object.entries(ENERGY_LABELS).map(([value, label]) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        ))}
                      </select>
                      {fieldError("energyType")}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="seats">Nombre de places passagers *</Label>
                      <Input
                        id="seats"
                        type="number"
                        min={1}
                        max={8}
                        value={vehicleForm.seats}
                        onChange={(e) => setVehicleForm({ ...vehicleForm, seats: parseInt(e.target.value) || 0 })}
                      />
                      {fieldError("seats")}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button type="submit" disabled={savingVehicle}>
                      {savingVehicle ? "Ajout..." : "Enregistrer le véhicule"}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setShowVehicleForm(false);
                        setVehicleErrors({});
                      }}
                    >
                      Annuler
                    </Button>
                  </div>
                </form>
              )}
            </CardContent>
          </Card>

          {/* Preferences */}
          <Card id="preferences">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <MessageCircle className="h-5 w-5 text-primary" />
                Mes préférences de chauffeur
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-3">
                {booleanPreferences.map(({ key, label, icon }) => (
                  <div key={key} className="flex items-center gap-3">
                    <Checkbox
                      id={`pref-${key}`}
                      checked={preferences[key]}
                      onCheckedChange={(checked) => setPreferences({ ...preferences, [key]: checked === true })}
                    />
                    <Label htmlFor={`pref-${key}`} className="flex items-center gap-2 cursor-pointer">
                      {icon}
                      {label}
                    </Label>
                  </div>
                ))}
              </div>

              <div className="space-y-2">
                <Label htmlFor="newPreference">Autres préférences</Label>
                <div className="flex gap-2">
                  <Input
                    id="newPreference"
                    placeholder="Ex. : pause toutes les 2 heures"
                    maxLength={100}
                    value={newPreference}
                    onChange={(e) => setNewPreference(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addCustomPreference();
                      }
                    }}
                  />
                  <Button type="button" variant="outline" onClick={addCustomPreference}>
                    <Plus className="h-4 w-4" />
                    Ajouter
                  </Button>
                </div>
                {preferences.customPreferences.length > 0 && (
                  <ul className="flex flex-wrap gap-2 pt-1">
                    {preferences.customPreferences.map((pref) => (
                      <li
                        key={pref}
                        className="flex items-center gap-1 rounded-full bg-surface px-3 py-1 text-sm text-darker"
                      >
                        {pref}
                        <button
                          type="button"
                          aria-label={`Retirer ${pref}`}
                          onClick={() => removeCustomPreference(pref)}
                          className="text-muted-foreground hover:text-red-600"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="flex items-center gap-3 flex-wrap">
                <Button onClick={savePreferences} disabled={savingPreferences}>
                  {savingPreferences ? "Enregistrement..." : "Enregistrer mes préférences"}
                </Button>
                {preferencesMessage && <p className="text-sm text-muted-foreground">{preferencesMessage}</p>}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
