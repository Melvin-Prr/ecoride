import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/middleware/auth";

/**
 * Return the signed-in user if they are an employee or an admin, else null.
 * The role is read from the database, not from the token.
 */
export async function requireStaff(request: NextRequest) {
  const auth = await requireAuth(request);
  if (!auth) {
    return null;
  }
  const user = await prisma.user.findUnique({
    where: { id: auth.userId },
    select: { id: true, role: true, suspended: true },
  });
  if (!user || user.suspended || (user.role !== "EMPLOYEE" && user.role !== "ADMIN")) {
    return null;
  }
  return user;
}
