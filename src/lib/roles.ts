/**
 * Roles a user can pick for themselves in their profile (US8).
 * EMPLOYEE and ADMIN are assigned by the platform, never self-selected.
 */
export const SELF_SELECTABLE_ROLES = ["PASSENGER", "DRIVER", "PASSENGER_DRIVER"] as const;
export type SelfSelectableRole = (typeof SELF_SELECTABLE_ROLES)[number];

export const ROLE_LABELS: Record<string, string> = {
  PASSENGER: "Passager",
  DRIVER: "Chauffeur",
  PASSENGER_DRIVER: "Passager et chauffeur",
  EMPLOYEE: "Employé",
  ADMIN: "Administrateur",
};

/** True when the role is allowed to publish trips. */
export function canDrive(role: string | null | undefined): boolean {
  return role === "DRIVER" || role === "PASSENGER_DRIVER";
}

export function isSelfSelectableRole(role: unknown): role is SelfSelectableRole {
  return typeof role === "string" && (SELF_SELECTABLE_ROLES as readonly string[]).includes(role);
}
