"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  DashboardHeader,
  DashboardShell,
  Section,
  StatCard,
  StatusBadge,
  EmptyState,
} from "@/components/dashboard";
import { ROLE_LABELS } from "@/lib/roles";
import {
  Users,
  Car,
  CircleCheck,
  Navigation,
  CalendarCheck,
  Coins,
  BarChart3,
  UserPlus,
  ShieldCheck,
} from "lucide-react";

/** Simple bar chart drawn with CSS: one column per day. */
function BarChart({
  data,
  color,
  unit,
}: {
  data: Array<{ date: string; value: number }>;
  color: string;
  unit: string;
}) {
  if (data.length === 0) {
    return <EmptyState icon={BarChart3} text="Aucune donnée disponible" />;
  }
  const max = Math.max(...data.map((d) => d.value), 1);
  const total = data.reduce((sum, d) => sum + d.value, 0);
  return (
    <div>
      <p className="mb-4 text-sm text-muted-foreground">
        Total sur la période :{" "}
        <span className="font-semibold text-darker">
          {total} {unit}
        </span>
      </p>
      <div
        className="flex h-48 items-end gap-1"
        role="img"
        aria-label={`Graphique, total ${total} ${unit}`}
      >
        {data.map((d) => (
          <div key={d.date} className="group relative flex h-full flex-1 items-end">
            <div
              className={`w-full rounded-t-sm ${color} transition-opacity group-hover:opacity-80`}
              style={{ height: `${Math.max((d.value / max) * 100, 2)}%` }}
            />
            <span className="pointer-events-none absolute -top-7 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded bg-darker px-2 py-0.5 text-xs text-white group-hover:block">
              {new Date(d.date).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })} ·{" "}
              {d.value}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-2 flex justify-between text-xs text-muted-foreground">
        <span>
          {new Date(data[0].date).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}
        </span>
        <span>
          {new Date(data[data.length - 1].date).toLocaleDateString("fr-FR", {
            day: "numeric",
            month: "short",
          })}
        </span>
      </div>
    </div>
  );
}

interface Analytics {
  stats: {
    totalUsers: number;
    totalCarpools: number;
    totalBookings: number;
    totalCredits: number;
    completedTrips: number;
    activeTrips: number;
  };
  charts: {
    carpoolsByDay: Array<{ date: string; count: number }>;
    creditsPerDay: Array<{ date: string; total: number }>;
  };
  recentUsers: Array<{
    id: string;
    pseudo: string;
    email: string;
    role: string;
    credits: number;
    suspended: boolean;
    createdAt: string;
  }>;
}

export default function AdminPage() {
  const { user, token, loading: authLoading } = useAuth();
  const router = useRouter();
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Employee creation form
  const [employeeForm, setEmployeeForm] = useState({
    email: "",
    pseudo: "",
    password: "",
  });
  const [employeeErrors, setEmployeeErrors] = useState<Record<string, string>>({});

  const fetchAnalytics = useCallback(async () => {
    if (!token) return;

    try {
      const response = await fetch("/api/admin/analytics", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setAnalytics(data.data);
      } else {
        console.error("Failed to fetch analytics");
      }
    } catch (error) {
      console.error("Error fetching analytics:", error);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    // Wait for the session to load before deciding where to send the user
    if (authLoading) {
      return;
    }

    if (!user) {
      router.push("/login");
      return;
    }

    if (user.role !== "ADMIN") {
      router.push("/");
      return;
    }

    fetchAnalytics();
  }, [user, authLoading, router, fetchAnalytics]);

  const handleCreateEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmployeeErrors({});
    setActionLoading("create-employee");

    try {
      const response = await fetch("/api/admin/employees", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(employeeForm),
      });

      const data = await response.json();

      if (response.ok) {
        alert("Compte employé créé avec succès !");
        setEmployeeForm({ email: "", pseudo: "", password: "" });
        fetchAnalytics(); // Refresh stats
      } else {
        if (data.errors) {
          setEmployeeErrors(data.errors);
        } else {
          alert(data.error || "Erreur lors de la création du compte");
        }
      }
    } catch (error) {
      console.error("Error creating employee:", error);
      alert("Erreur lors de la création du compte");
    } finally {
      setActionLoading(null);
    }
  };

  const handleSuspendUser = async (userId: string, suspend: boolean) => {
    const confirmMessage = suspend
      ? "Voulez-vous vraiment suspendre cet utilisateur ? Il ne pourra plus se connecter."
      : "Voulez-vous vraiment lever la suspension de cet utilisateur ?";

    if (!confirm(confirmMessage)) return;

    setActionLoading(`suspend-${userId}`);

    try {
      const response = await fetch(`/api/admin/users/${userId}/suspend`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ suspended: suspend }),
      });

      const data = await response.json();

      if (response.ok) {
        alert(data.message);
        fetchAnalytics(); // Refresh user list
      } else {
        alert(data.error || "Erreur lors de la modification du statut");
      }
    } catch (error) {
      console.error("Error suspending user:", error);
      alert("Erreur lors de la modification du statut");
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface">
        <p className="text-muted-foreground">Chargement...</p>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface">
        <p className="text-red-600">Erreur lors du chargement des données</p>
      </div>
    );
  }

  const fieldError = (name: string) =>
    employeeErrors[name] ? (
      <p className="text-red-600 text-sm mt-1">{employeeErrors[name]}</p>
    ) : null;

  const userActions = (u: Analytics["recentUsers"][number]) =>
    u.role !== "ADMIN" && (
      <Button
        size="sm"
        variant={u.suspended ? "outline" : "ghost"}
        onClick={() => handleSuspendUser(u.id, !u.suspended)}
        disabled={actionLoading === `suspend-${u.id}`}
        className={u.suspended ? "" : "text-red-600 hover:bg-surface hover:text-red-700"}
      >
        {actionLoading === `suspend-${u.id}`
          ? "..."
          : u.suspended
            ? "Lever la suspension"
            : "Suspendre"}
      </Button>
    );

  const roleTone = (role: string) =>
    role === "ADMIN" ? "red" : role === "EMPLOYEE" ? "primary" : "neutral";

  return (
    <DashboardShell>
      <DashboardHeader
        eyebrow="Administration"
        title="Espace administrateur"
        subtitle="Suivez l'activité de la plateforme, gérez les comptes et l'équipe."
      >
        <div className="rounded-xl bg-white/10 px-5 py-3">
          <p className="text-xs text-white/70">Crédits gagnés par la plateforme</p>
          <p className="font-heading text-2xl font-bold text-white">
            {analytics.stats.totalCredits}
          </p>
        </div>
      </DashboardHeader>

      {/* Statistics */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
        <StatCard icon={Users} label="Utilisateurs" value={analytics.stats.totalUsers} />
        <StatCard icon={Car} label="Covoiturages" value={analytics.stats.totalCarpools} />
        <StatCard icon={CalendarCheck} label="Réservations" value={analytics.stats.totalBookings} />
        <StatCard
          icon={Navigation}
          label="Trajets en cours"
          value={analytics.stats.activeTrips}
          tone="amber"
        />
        <StatCard
          icon={CircleCheck}
          label="Trajets terminés"
          value={analytics.stats.completedTrips}
          tone="green"
        />
        <StatCard
          icon={Coins}
          label="Crédits plateforme"
          value={analytics.stats.totalCredits}
          tone="amber"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Section icon={BarChart3} title="Covoiturages par jour">
          <BarChart
            data={analytics.charts.carpoolsByDay.map((d) => ({ date: d.date, value: d.count }))}
            color="bg-primary"
            unit="covoiturages"
          />
        </Section>
        <Section icon={Coins} title="Crédits gagnés par jour">
          <BarChart
            data={analytics.charts.creditsPerDay.map((d) => ({ date: d.date, value: d.total }))}
            color="bg-accent-amber"
            unit="crédits"
          />
        </Section>
      </div>

      {/* Users */}
      <Section icon={ShieldCheck} title="Gestion des utilisateurs">
        {/* Table on large screens */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-muted-foreground">
                <th className="py-3 pr-2 font-semibold">Utilisateur</th>
                <th className="px-2 py-3 font-semibold">Rôle</th>
                <th className="px-2 py-3 font-semibold">Crédits</th>
                <th className="px-2 py-3 font-semibold">Statut</th>
                <th className="py-3 pl-2 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {analytics.recentUsers.map((u) => (
                <tr key={u.id} className="border-b border-border last:border-0 hover:bg-surface">
                  <td className="py-3 pr-2">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-surface font-semibold text-darker">
                        {u.pseudo.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-darker">{u.pseudo}</p>
                        <p className="text-xs text-muted-foreground">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-2 py-3">
                    <StatusBadge tone={roleTone(u.role)}>
                      {ROLE_LABELS[u.role] ?? u.role}
                    </StatusBadge>
                  </td>
                  <td className="px-2 py-3 text-darker">{u.credits}</td>
                  <td className="px-2 py-3">
                    <StatusBadge tone={u.suspended ? "red" : "green"}>
                      {u.suspended ? "Suspendu" : "Actif"}
                    </StatusBadge>
                  </td>
                  <td className="py-3 pl-2 text-right">{userActions(u)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Cards on mobile */}
        <ul className="space-y-3 md:hidden">
          {analytics.recentUsers.map((u) => (
            <li key={u.id} className="rounded-lg border border-border p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-surface font-semibold text-darker">
                  {u.pseudo.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-darker">{u.pseudo}</p>
                  <p className="truncate text-xs text-muted-foreground">{u.email}</p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <StatusBadge tone={roleTone(u.role)}>{ROLE_LABELS[u.role] ?? u.role}</StatusBadge>
                <StatusBadge tone={u.suspended ? "red" : "green"}>
                  {u.suspended ? "Suspendu" : "Actif"}
                </StatusBadge>
                <StatusBadge>{u.credits} crédits</StatusBadge>
                <span className="ml-auto">{userActions(u)}</span>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      {/* Employee creation */}
      <Section icon={UserPlus} title="Créer un compte employé">
        <form
          onSubmit={handleCreateEmployee}
          className="grid grid-cols-1 items-start gap-4 md:grid-cols-[1fr_1fr_1fr_auto]"
        >
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={employeeForm.email}
              onChange={(e) => setEmployeeForm({ ...employeeForm, email: e.target.value })}
              aria-invalid={!!employeeErrors.email}
              disabled={actionLoading === "create-employee"}
            />
            {fieldError("email")}
          </div>
          <div className="space-y-2">
            <Label htmlFor="pseudo">Pseudo</Label>
            <Input
              id="pseudo"
              type="text"
              value={employeeForm.pseudo}
              onChange={(e) => setEmployeeForm({ ...employeeForm, pseudo: e.target.value })}
              aria-invalid={!!employeeErrors.pseudo}
              disabled={actionLoading === "create-employee"}
            />
            {fieldError("pseudo")}
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Mot de passe</Label>
            <Input
              id="password"
              type="password"
              value={employeeForm.password}
              onChange={(e) => setEmployeeForm({ ...employeeForm, password: e.target.value })}
              aria-invalid={!!employeeErrors.password}
              disabled={actionLoading === "create-employee"}
            />
            {fieldError("password")}
          </div>
          <Button
            type="submit"
            className="md:mt-[22px]"
            disabled={actionLoading === "create-employee"}
          >
            <UserPlus className="h-4 w-4" />
            {actionLoading === "create-employee" ? "Création..." : "Créer"}
          </Button>
        </form>
      </Section>
    </DashboardShell>
  );
}
