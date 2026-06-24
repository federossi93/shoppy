import prisma from "@/lib/prisma";

export async function getProducts() {
  return await prisma.product.findMany({
    where: { active: true },
    include: { category: true },
    orderBy: { id: "desc" },
  });
}

export async function getAllProducts() {
  return await prisma.product.findMany({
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