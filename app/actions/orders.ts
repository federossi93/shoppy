"use server";

import { revalidatePath } from "next/cache";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-guard";

const NEXT_STATUS: Record<string, string> = {
  paid: "spedito",
  spedito: "consegnato",
};

export async function advanceOrderStatus(orderId: number) {
  await requireAdmin();

  const order = await prisma.order.findUniqueOrThrow({ where: { id: orderId } });
  const next = NEXT_STATUS[order.status];

  if (!next) throw new Error("Stato già finale");

  await prisma.order.update({ where: { id: orderId }, data: { status: next } });
  revalidatePath("/dashboard/ordini");
}
