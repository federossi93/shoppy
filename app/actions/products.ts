"use server";

import prisma from "@/lib/prisma";
import { z } from "zod";
import { productSchema } from "@/lib/validations";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth-guard";
import { parseSpecs } from "@/lib/specs";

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
  await requireAdmin();

  const validatedFields = parseProductForm(formData);

  if (!validatedFields.success) {
    return { errors: z.flattenError(validatedFields.error).fieldErrors };
  }

  const specs = parseSpecs((formData.get("specs") as string | null) ?? "");

  await prisma.product.create({
    data: {
      ...validatedFields.data,
      specs: { create: specs },
    },
  });

  revalidatePath("/dashboard/prodotti");
  revalidatePath("/");

  return { success: true };
}

export async function updateProduct(
  id: number,
  prevState: unknown,
  formData: FormData,
): Promise<ProductFormState> {
  await requireAdmin();

  const validatedFields = parseProductForm(formData);

  if (!validatedFields.success) {
    return { errors: z.flattenError(validatedFields.error).fieldErrors };
  }

  const specs = parseSpecs((formData.get("specs") as string | null) ?? "");

  await prisma.$transaction([
    prisma.productSpec.deleteMany({ where: { productId: id } }),
    prisma.product.update({
      where: { id },
      data: {
        ...validatedFields.data,
        specs: { create: specs },
      },
    }),
  ]);

  revalidatePath("/dashboard/prodotti");
  revalidatePath("/");

  return { success: true };
}

export type DeleteProductState = { success?: boolean };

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
