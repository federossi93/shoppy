"use server";

import prisma from "@/lib/prisma";
import { z } from "zod";
import { productSchema } from "@/lib/validations";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth-guard";

export type ProductFormState = {
  errors?: {
    name?: string[];
    price?: string[];
    stock?: string[];
    description?: string[];
    image?: string[];
    categoryId?: string[];
  };
  success?: boolean;
};

// estrae e valida i campi prodotto dal FormData (riusato da create e update)
function parseProductForm(formData: FormData) {
  return productSchema.safeParse({
    name: formData.get("name"),
    price: formData.get("price"),
    stock: formData.get("stock"),
    description: formData.get("description"),
    image: formData.get("image"),
    categoryId: formData.get("categoryId"),
  });
}

export async function createProduct(
  prevState: unknown,
  formData: FormData,
): Promise<ProductFormState> {
  const validatedFields = parseProductForm(formData);

  if (!validatedFields.success) {
    return { errors: z.flattenError(validatedFields.error).fieldErrors };
  }

  await prisma.product.create({ data: validatedFields.data });

  revalidatePath("/dashboard/prodotti");
  revalidatePath("/");

  return { success: true };
}

export async function updateProduct(
  id: number,
  prevState: unknown,
  formData: FormData,
): Promise<ProductFormState> {
  const validatedFields = parseProductForm(formData);

  if (!validatedFields.success) {
    return { errors: z.flattenError(validatedFields.error).fieldErrors };
  }

  await prisma.product.update({
    where: { id },
    data: validatedFields.data,
  });

  revalidatePath("/dashboard/prodotti");
  revalidatePath("/");

  return { success: true };
}

export type DeleteProductState = { success?: boolean };

// removeProduct: il select "mode" decide se disattivare (soft) o eliminare (hard)
export async function removeProduct(
  id: number,
  prevState: unknown,
  formData: FormData,
): Promise<DeleteProductState> {
  await requireAdmin();

  const mode = formData.get("mode");

  if (mode === "delete") {
    await prisma.product.delete({ where: { id } });
  } else {
    await prisma.product.update({
      where: { id },
      data: { active: false },
    });
  }

  revalidatePath("/dashboard/prodotti");
  revalidatePath("/");

  return { success: true };
}

// reactivateProduct: rimette il prodotto nello shop (active = true)
export async function reactivateProduct(
  id: number,
  _formData: FormData,
): Promise<void> {
  await requireAdmin();

  await prisma.product.update({
    where: { id },
    data: { active: true },
  });

  revalidatePath("/dashboard/prodotti");
  revalidatePath("/");
}
