"use server";

import { addItem, updateItem, removeItem } from "@/lib/cart";
import { revalidatePath } from "next/cache";

export type AddToCartState = { error?: string; ok?: boolean };

// nota di sicurezza: una Server Action è raggiungibile via POST diretto,
// quindi validiamo sempre l'input qui, non ci fidiamo della UI.
export async function addToCart(
  prevState: unknown,
  formData: FormData,
): Promise<AddToCartState> {
  const productId = Number(formData.get("productId"));
  const rawQty = Number(formData.get("quantity") ?? 1);
  if (!Number.isInteger(productId) || productId <= 0) {
    return { error: "Prodotto non valido" };
  }
  const quantity = Number.isInteger(rawQty) && rawQty > 0 ? rawQty : 1;

  await addItem(productId, quantity);
  revalidatePath("/cart");
  revalidatePath("/", "layout"); // aggiorna il badge nell'header condiviso
  return { ok: true };
}

export async function updateCartItem(formData: FormData): Promise<void> {
  const productId = Number(formData.get("productId"));
  const quantity = Number(formData.get("quantity"));
  if (!Number.isInteger(productId) || productId <= 0) return;

  await updateItem(productId, Number.isInteger(quantity) ? quantity : 0);
  revalidatePath("/cart");
  revalidatePath("/", "layout");
}

export async function removeCartItem(formData: FormData): Promise<void> {
  const productId = Number(formData.get("productId"));
  if (!Number.isInteger(productId) || productId <= 0) return;

  await removeItem(productId);
  revalidatePath("/cart");
  revalidatePath("/", "layout");
}

// imposta la quantità assoluta di un prodotto (usata dallo stepper ottimistico
// delle card). quantity <= 0 → updateItem rimuove la riga.
export async function setCartQuantity(
  productId: number,
  quantity: number,
): Promise<void> {
  if (!Number.isInteger(productId) || productId <= 0) return;

  await updateItem(productId, Number.isInteger(quantity) ? quantity : 0);
  revalidatePath("/cart");
  revalidatePath("/", "layout");
}
