import { auth } from "@/auth";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { hasDashboardAccess } from "@/lib/roles";

export async function requireAdmin() {
  const session = await auth();
  const userId = Number(session?.user?.id);

  if (!Number.isInteger(userId) || userId <= 0) {
    redirect("/");
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { role: true },
  });

  if (!user || !hasDashboardAccess(user.role)) {
    redirect("/");
  }

  return { ...session, user: { ...session!.user, role: user.role } };
}
