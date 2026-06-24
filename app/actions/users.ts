"use server";

import { revalidatePath } from "next/cache";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-guard";

const VALID_ROLES = ["user", "vendor", "admin"] as const;

export async function changeUserRole(userId: number, role: string) {
  const session = await requireAdmin();

  if (!VALID_ROLES.includes(role as (typeof VALID_ROLES)[number])) {
    throw new Error("Ruolo non valido");
  }

  // guard anti-self-edit lato server
  if (parseInt(session.user.id, 10) === userId) {
    throw new Error("Non puoi modificare il tuo stesso account");
  }

  await prisma.user.update({
    where: { id: userId },
    data: { role },
  });

  revalidatePath("/dashboard/account");
}
