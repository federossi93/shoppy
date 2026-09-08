import prisma from "@/lib/prisma";
import type { Prisma } from "@prisma/client";
import type { ProductFilters } from "@/lib/product-filters";

export async function getProducts(filters?: ProductFilters) {
  const price =
    filters?.price === "under-100"
      ? { lt: 100 }
      : filters?.price === "100-150"
        ? { gte: 100, lte: 150 }
        : filters?.price === "over-150"
          ? { gt: 150 }
          : undefined;
  const orderBy =
    filters?.sort === "price-asc"
      ? { price: "asc" as const }
      : filters?.sort === "price-desc"
        ? { price: "desc" as const }
        : { id: "desc" as const };

  return await prisma.product.findMany({
    where: {
      active: true,
      OR: filters?.query
        ? [
            { name: { contains: filters.query } },
            { description: { contains: filters.query } },
            { category: { name: { contains: filters.query } } },
          ]
        : undefined,
      category: filters?.category ? { name: filters.category } : undefined,
      price,
      stock: filters?.inStock ? { gt: 0 } : undefined,
    },
    include: { category: true },
    orderBy,
  });
}

export async function getAllProducts(where?: Prisma.ProductWhereInput) {
  return await prisma.product.findMany({
    where,
    include: {
      category: true,
      specs: { orderBy: { order: "asc" } },
    },
    orderBy: { id: "desc" },
  });
}

export async function getProductById(id: number) {
  return await prisma.product.findFirst({
    where: { id, active: true },
    include: {
      images: { orderBy: { order: "asc" } },
      category: true,
      specs: { orderBy: { order: "asc" } },
    },
  });
}
