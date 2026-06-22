import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // admin (upsert per email: idempotente)
  const password = await bcrypt.hash("Admin123!", 10);
  await prisma.user.upsert({
    where: { email: "admin@admin.com" },
    update: {},
    create: {
      email: "admin@admin.com",
      password,
      role: "admin",
      firstName: "Federico",
      lastName: "Rossi",
      acceptedTerms: false,
    },
  });

  // categorie (name non è unique → find-or-create)
  const categoryNames = ["Informatica", "Giardinaggio", "Elettrodomestici"];
  const categoryId = {};
  for (const name of categoryNames) {
    let cat = await prisma.category.findFirst({ where: { name } });
    if (!cat) cat = await prisma.category.create({ data: { name } });
    categoryId[name] = cat.id;
  }

  // prodotti + immagini di galleria (skip se già presente per nome)
  const products = [
    {
      name: "MacBook",
      price: 799.0,
      stock: 4,
      description: "bello bello",
      category: "Informatica",
      images: [
        "https://picsum.photos/seed/macbook-a/800/800",
        "https://picsum.photos/seed/macbook-b/800/800",
      ],
    },
    {
      name: "Vaso in ceramica",
      price: 5.99,
      stock: 10,
      description: "Vaso capiente",
      category: "Giardinaggio",
      images: ["https://picsum.photos/seed/vaso-a/800/800"],
    },
    {
      name: "Tostapane",
      price: 20.34,
      stock: 30,
      description: "tosta il pane",
      category: "Elettrodomestici",
      images: [
        "https://picsum.photos/seed/tostapane-a/800/800",
        "https://picsum.photos/seed/tostapane-b/800/800",
      ],
    },
  ];

  for (const p of products) {
    const existing = await prisma.product.findFirst({ where: { name: p.name } });
    if (existing) {
      console.log(`(skip) prodotto già presente: ${p.name}`);
      continue;
    }
    await prisma.product.create({
      data: {
        name: p.name,
        price: p.price,
        stock: p.stock,
        description: p.description,
        categoryId: categoryId[p.category],
        images: {
          create: p.images.map((url, i) => ({ url, order: i })),
        },
      },
    });
    console.log(`+ prodotto ${p.name} (${p.images.length} immagini)`);
  }

  console.log("seed completato");
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
