import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // admin (upsert per email: idempotente). La password arriva dall'ambiente, mai dal repository.
  if (process.env.ADMIN_PASSWORD) {
    const password = await bcrypt.hash(process.env.ADMIN_PASSWORD, 10);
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
  }

  // Account demo opzionale: le credenziali arrivano dall'ambiente, mai dal repository.
  if (process.env.RECRUITER_EMAIL && process.env.RECRUITER_PASSWORD) {
    const recruiterPassword = await bcrypt.hash(process.env.RECRUITER_PASSWORD, 10);
    await prisma.user.upsert({
      where: { email: process.env.RECRUITER_EMAIL },
      update: { password: recruiterPassword, role: "recruiter" },
      create: {
        email: process.env.RECRUITER_EMAIL,
        password: recruiterPassword,
        role: "recruiter",
        firstName: "Recruiter",
        lastName: "Demo",
        acceptedTerms: true,
      },
    });
  }

  // Rinomina le categorie del seed originale, mantenendo gli stessi record.
  const categorySeeds = [
    { name: "Studio", legacyName: "Informatica" },
    { name: "Casa", legacyName: "Giardinaggio" },
    { name: "Audio", legacyName: "Elettrodomestici" },
    { name: "Cucina" },
    { name: "Outdoor" },
  ];
  const categoryId = {};
  for (const { name, legacyName } of categorySeeds) {
    let category = await prisma.category.findFirst({
      where: { name: { in: [name, legacyName].filter(Boolean) } },
    });
    category = category
      ? await prisma.category.update({ where: { id: category.id }, data: { name } })
      : await prisma.category.create({ data: { name } });
    categoryId[name] = category.id;
  }

  // Catalogo demo: nomi originali e immagini locali generate per il progetto.
  const products = [
    {
      name: "Linea K2",
      legacyName: "MacBook",
      price: 149,
      stock: 8,
      description: "Tastiera meccanica wireless compatta, progettata per una scrivania essenziale e silenziosa.",
      image: "/products/linea-k2.webp",
      category: "Studio",
      specs: [
        ["Layout", "75% — ISO"],
        ["Connessione", "Bluetooth e USB-C"],
        ["Materiale", "Alluminio anodizzato"],
      ],
    },
    {
      name: "Forma 02",
      legacyName: "Vaso in ceramica",
      price: 79,
      stock: 14,
      description: "Vaso scultoreo modellato a mano, con una superficie materica che rende unico ogni ambiente.",
      image: "/products/forma-02.webp",
      category: "Casa",
      specs: [
        ["Materiale", "Gres opaco"],
        ["Altezza", "31 cm"],
        ["Finitura", "Avorio puntinato"],
      ],
    },
    {
      name: "Brio T1",
      legacyName: "Tostapane",
      price: 99,
      stock: 10,
      description: "Un tostapane compatto in acciaio verniciato, con controlli intuitivi e sette livelli di doratura.",
      image: "/products/brio-t1.webp",
      category: "Casa",
      specs: [
        ["Potenza", "900 W"],
        ["Livelli", "7"],
        ["Corpo", "Acciaio verniciato"],
      ],
    },
    {
      name: "Auralis H1",
      price: 189,
      stock: 12,
      description: "Cuffie wireless avvolgenti con cancellazione attiva del rumore e un suono caldo, preciso.",
      image: "/products/auralis-h1.webp",
      category: "Audio",
      specs: [
        ["Autonomia", "38 ore"],
        ["Connessione", "Bluetooth 5.3"],
        ["Peso", "248 g"],
      ],
    },
    {
      name: "Halo 01",
      price: 129,
      stock: 6,
      description: "Lampada da tavolo orientabile con luce calda e profilo sottile, pensata per lettura e lavoro.",
      image: "/products/halo-01.webp",
      category: "Studio",
      specs: [
        ["Luce", "LED 2700 K"],
        ["Altezza", "48 cm"],
        ["Materiale", "Acciaio verniciato"],
      ],
    },
    {
      name: "Onda S1",
      price: 119,
      stock: 9,
      description: "Speaker portatile rivestito in tessuto, con suono a 360° e resistenza agli spruzzi.",
      image: "/products/onda-s1.webp",
      category: "Audio",
      specs: [
        ["Autonomia", "16 ore"],
        ["Protezione", "IPX5"],
        ["Connessione", "Bluetooth 5.3"],
      ],
    },
    {
      name: "Arco D1",
      price: 89,
      stock: 18,
      description: "Dock di ricarica wireless in alluminio, compatto e inclinato per tenere lo schermo sempre visibile.",
      image: "/products/arco-d1.webp",
      category: "Studio",
      specs: [
        ["Potenza", "15 W"],
        ["Connessione", "USB-C"],
        ["Materiale", "Alluminio anodizzato"],
      ],
    },
    {
      name: "Nodo M1",
      price: 69,
      stock: 24,
      description: "Mouse wireless ergonomico dal profilo morbido, preciso e silenzioso per il lavoro quotidiano.",
      image: "/products/nodo-m1.webp",
      category: "Studio",
      specs: [
        ["Sensore", "4000 DPI"],
        ["Autonomia", "4 mesi"],
        ["Connessione", "Bluetooth 5.2"],
      ],
    },
    {
      name: "Vela P1",
      price: 249,
      stock: 5,
      description: "Proiettore portatile Full HD dal corpo compatto, pensato per cinema e presentazioni in ogni stanza.",
      image: "/products/vela-p1.webp",
      category: "Studio",
      specs: [
        ["Risoluzione", "Full HD"],
        ["Luminosità", "450 ANSI lumen"],
        ["Connessione", "Wi-Fi e HDMI"],
      ],
    },
    {
      name: "Echo B2",
      price: 139,
      stock: 16,
      description: "Auricolari wireless con cancellazione del rumore e una custodia compatta dalla finitura soft-touch.",
      image: "/products/echo-b2.webp",
      category: "Audio",
      specs: [
        ["Autonomia", "30 ore con custodia"],
        ["Protezione", "IPX4"],
        ["Connessione", "Bluetooth 5.3"],
      ],
    },
    {
      name: "Giro R1",
      price: 229,
      stock: 4,
      description: "Giradischi a cinghia con piatto in acrilico fumé e controlli ridotti all'essenziale.",
      image: "/products/giro-r1.webp",
      category: "Audio",
      specs: [
        ["Velocità", "33 e 45 giri"],
        ["Trazione", "A cinghia"],
        ["Uscita", "RCA e Bluetooth"],
      ],
    },
    {
      name: "Moka K1",
      price: 109,
      stock: 11,
      description: "Bollitore elettrico a collo d'oca con temperatura regolabile per caffè filtro e tè.",
      image: "/products/moka-k1.webp",
      category: "Cucina",
      specs: [
        ["Capacità", "0,9 L"],
        ["Temperatura", "40–100 °C"],
        ["Potenza", "1200 W"],
      ],
    },
    {
      name: "Caffè G1",
      price: 129,
      stock: 9,
      description: "Macinacaffè compatto con regolazione continua e macine coniche per un risultato uniforme.",
      image: "/products/caffe-g1.webp",
      category: "Cucina",
      specs: [
        ["Macine", "Coniche in acciaio"],
        ["Capacità", "250 g"],
        ["Regolazione", "40 livelli"],
      ],
    },
    {
      name: "Terra B1",
      price: 59,
      stock: 13,
      description: "Ciotola da portata in gres smaltato, modellata con un bordo organico leggermente irregolare.",
      image: "/products/terra-b1.webp",
      category: "Casa",
      specs: [
        ["Materiale", "Gres smaltato"],
        ["Diametro", "32 cm"],
        ["Finitura", "Terracotta lucida"],
      ],
    },
    {
      name: "Loom T1",
      price: 149,
      stock: 7,
      description: "Plaid in lana naturale dal disegno geometrico, caldo ma leggero e rifinito con frange corte.",
      image: "/products/loom-t1.webp",
      category: "Casa",
      specs: [
        ["Materiale", "100% lana"],
        ["Misure", "130 × 180 cm"],
        ["Peso", "780 g"],
      ],
    },
    {
      name: "Trek F1",
      price: 45,
      stock: 0,
      description: "Borraccia termica in acciaio con finitura antiscivolo e tappo ad anello, pronta per ogni percorso.",
      image: "/products/trek-f1.webp",
      category: "Outdoor",
      specs: [
        ["Capacità", "750 ml"],
        ["Isolamento", "24 ore freddo"],
        ["Materiale", "Acciaio inox"],
      ],
    },
  ];

  for (const p of products) {
    const existing = await prisma.product.findFirst({
      where: { name: { in: [p.name, p.legacyName].filter(Boolean) } },
    });
    const data = {
      name: p.name,
      price: p.price,
      stock: p.stock,
      description: p.description,
      image: p.image,
      active: true,
    };

    if (existing) {
      await prisma.product.update({
        where: { id: existing.id },
        data: {
          ...data,
          category: { connect: { id: categoryId[p.category] } },
          images: { deleteMany: {} },
          specs: {
            deleteMany: {},
            create: p.specs.map(([key, value], order) => ({ key, value, order })),
          },
        },
      });
      console.log(`↻ prodotto aggiornato: ${p.name}`);
      continue;
    }

    await prisma.product.create({
      data: {
        ...data,
        category: { connect: { id: categoryId[p.category] } },
        specs: {
          create: p.specs.map(([key, value], order) => ({ key, value, order })),
        },
      },
    });
    console.log(`+ prodotto ${p.name}`);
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
