import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// immagini extra (oltre alla copertina) per prodotto, by nome
const gallery = {
  MacBook: [
    "https://picsum.photos/seed/macbook-a/800/800",
    "https://picsum.photos/seed/macbook-b/800/800",
  ],
  "Vaso in ceramica": ["https://picsum.photos/seed/vaso-a/800/800"],
  Tostapane: [
    "https://picsum.photos/seed/tostapane-a/800/800",
    "https://picsum.photos/seed/tostapane-b/800/800",
  ],
};

async function main() {
  for (const [name, urls] of Object.entries(gallery)) {
    const product = await prisma.product.findFirst({ where: { name } });
    if (!product) {
      console.log(`(skip) prodotto non trovato: ${name}`);
      continue;
    }
    // idempotente: non duplica url già presenti per quel prodotto
    const existing = await prisma.productImage.findMany({
      where: { productId: product.id },
      select: { url: true },
    });
    const existingUrls = new Set(existing.map((i) => i.url));
    let order = existing.length;
    for (const url of urls) {
      if (existingUrls.has(url)) continue;
      await prisma.productImage.create({
        data: { url, order: order++, productId: product.id },
      });
      console.log(`+ immagine per ${name}: ${url}`);
    }
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
