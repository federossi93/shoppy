"use server";

import { revalidatePath } from "next/cache";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-guard";
import { canAssignRole } from "@/lib/roles";

const VALID_ROLES = ["user", "vendor", "admin"] as const;

export async function changeUserRole(userId: number, role: string) {
  const session = await requireAdmin();

  if (!Number.isInteger(userId) || userId <= 0) {
    throw new Error("Utente non valido");
  }

  if (!VALID_ROLES.includes(role as (typeof VALID_ROLES)[number])) {
    throw new Error("Ruolo non valido");
  }

  // guard anti-self-edit lato server
  if (parseInt(session.user.id, 10) === userId) {
    throw new Error("Non puoi modificare il tuo stesso account");
  }

  if (!canAssignRole(session.user.role, role)) {
    throw new Error("Non puoi assegnare il ruolo admin");
  }

  const result = await prisma.user.updateMany({
    where: { id: userId, role: { not: "admin" } },
    data: { role },
  });

  if (result.count === 0) {
    throw new Error("Non puoi modificare un account admin");
  }

  revalidatePath("/dashboard/account");
}
