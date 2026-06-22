import prisma from "@/lib/prisma";

export async function getProducts() {
  return await prisma.product.findMany({
    where: { active: true },
    include: { category: true },
    orderBy: { id: "desc" },
  });
}

// vista gestionale admin: tutti i prodotti, anche i disattivati
export async function getAllProducts() {
  return await prisma.product.findMany({
    include: { category: true },
    orderBy: { id: "desc" },
  });
}

// dettaglio prodotto per la pagina /prodotti/[id]: include galleria e categoria
export async function getProductById(id: number) {
  return await prisma.product.findFirst({
    where: { id, active: true },
    include: {
      images: { orderBy: { order: "asc" } },
      category: true,
    },
  });
}
