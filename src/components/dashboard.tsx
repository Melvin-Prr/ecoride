import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/** Dark banner that opens every personal space, in the style of the home page hero. */
export function DashboardHeader({
  eyebrow,
  title,
  subtitle,
  children,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-6 rounded-2xl bg-dark px-6 py-8 text-white md:flex-row md:items-center md:justify-between md:px-10 md:py-10">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-sky">{eyebrow}</p>
        <h1 className="mt-2 text-3xl font-bold text-white md:text-4xl">{title}</h1>
        {subtitle && <p className="mt-2 max-w-xl text-white/75">{subtitle}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-3">{children}</div>}
    </div>
  );
}

/** Page wrapper shared by the personal spaces. */
export function DashboardShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-surface px-4 pb-16 pt-6 md:pt-10">
      <div className="mx-auto max-w-6xl space-y-6">{children}</div>
    </div>
  );
}

const tones = {
  primary: "bg-accent text-primary",
  amber: "bg-amber-100 text-accent-amber",
  green: "bg-green-100 text-success",
  red: "bg-red-100 text-red-600",
};

export function StatCard({
  icon: Icon,
  label,
  value,
  tone = "primary",
}: {
  icon: LucideIcon;
  label: string;
  value: React.ReactNode;
  tone?: keyof typeof tones;
}) {
  return (
    <div className="flex flex-col items-start gap-3 rounded-xl border border-border bg-white p-4 sm:flex-row sm:items-center sm:gap-4 sm:p-5">
      <div
        className={cn(
          "flex h-11 w-11 shrink-0 items-center justify-center rounded-lg",
          tones[tone]
        )}
      >
        <Icon className="h-5 w-5" />
      </div>
      <div className="min-w-0">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="font-heading text-2xl font-bold text-darker">{value}</p>
      </div>
    </div>
  );
}

export function Section({
  icon: Icon,
  title,
  action,
  children,
  className,
}: {
  icon?: LucideIcon;
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("rounded-xl border border-border bg-white p-5 md:p-6", className)}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-darker">
          {Icon && <Icon className="h-5 w-5 text-primary" />}
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function EmptyState({
  icon: Icon,
  text,
  children,
}: {
  icon: LucideIcon;
  text: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center rounded-lg bg-surface px-4 py-10 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-muted-foreground shadow-sm">
        <Icon className="h-6 w-6" />
      </div>
      <p className="mt-3 text-sm text-muted-foreground">{text}</p>
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}

const badgeTones = {
  neutral: "bg-surface text-dark",
  primary: "bg-accent text-primary",
  green: "bg-green-100 text-success",
  amber: "bg-amber-100 text-accent-amber",
  red: "bg-red-100 text-red-700",
};

export function StatusBadge({
  tone = "neutral",
  children,
}: {
  tone?: keyof typeof badgeTones;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium",
        badgeTones[tone]
      )}
    >
      {children}
    </span>
  );
}
