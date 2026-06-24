import { cookies } from "next/headers";
import prisma from "@/lib/prisma";
import { auth } from "@/auth";
import {
  type CartLine,
  addLine,
  setLine,
  removeLine,
  mergeLines,
  reconcile,
  cartTotal,
} from "@/lib/cart-logic";

const GUEST_COOKIE = "guest_cart";

export type CartItemView = {
  productId: number;
  name: string;
  price: number;
  image: string | null;
  stock: number;
  quantity: number;
  subtotal: number;
};

export type CartView = { items: CartItemView[]; total: number };

// la sessione porta l'email ma non l'id: risaliamo all'id dal DB
async function getUserId(): Promise<number | null> {
  const session = await auth();
  const email = session?.user?.email;
  if (!email) return null;
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });
  return user?.id ?? null;
}

// --- lettura/scrittura grezza delle righe ---

async function readGuestLines(): Promise<CartLine[]> {
  const store = await cookies();
  const raw = store.get(GUEST_COOKIE)?.value;
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (l) =>
          typeof l?.productId === "number" && typeof l?.quantity === "number",
      )
      .map((l) => ({ productId: l.productId, quantity: l.quantity }));
  } catch {
    return [];
  }
}

async function writeGuestLines(lines: CartLine[]): Promise<void> {
  const store = await cookies();
  store.set(GUEST_COOKIE, JSON.stringify(lines), {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 30,
    path: "/",
  });
}

async function readUserLines(userId: number): Promise<CartLine[]> {
  const cart = await prisma.cart.findUnique({
    where: { userId },
    include: { items: true },
  });
  if (!cart) return [];
  return cart.items.map((i) => ({
    productId: i.productId,
    quantity: i.quantity,
  }));
}

// sostituisce interamente le righe del carrello dell'utente: semplice e prevedibile
async function writeUserLines(userId: number, lines: CartLine[]): Promise<void> {
  const cart = await prisma.cart.upsert({
    where: { userId },
    update: {},
    create: { userId },
  });
  await prisma.$transaction([
    prisma.cartItem.deleteMany({ where: { cartId: cart.id } }),
    ...lines.map((l) =>
      prisma.cartItem.create({
        data: { cartId: cart.id, productId: l.productId, quantity: l.quantity },
      }),
    ),
  ]);
}

async function readLines(userId: number | null): Promise<CartLine[]> {
  return userId ? readUserLines(userId) : readGuestLines();
}

async function writeLines(
  userId: number | null,
  lines: CartLine[],
): Promise<void> {
  if (userId) await writeUserLines(userId, lines);
  else await writeGuestLines(lines);
}

async function fetchProducts(productIds: number[]) {
  if (productIds.length === 0) return [];
  return prisma.product.findMany({
    where: { id: { in: productIds } },
    select: {
      id: true,
      name: true,
      price: true,
      image: true,
      stock: true,
      active: true,
    },
  });
}

// --- API pubblica ---

export async function addItem(
  productId: number,
  quantity: number,
): Promise<void> {
  const userId = await getUserId();
  const next = addLine(await readLines(userId), productId, quantity);
  const products = await fetchProducts(next.map((l) => l.productId));
  await writeLines(userId, reconcile(next, products));
}

export async function updateItem(
  productId: number,
  quantity: number,
): Promise<void> {
  const userId = await getUserId();
  const next = setLine(await readLines(userId), productId, quantity);
  const products = await fetchProducts(next.map((l) => l.productId));
  await writeLines(userId, reconcile(next, products));
}

export async function removeItem(productId: number): Promise<void> {
  const userId = await getUserId();
  await writeLines(userId, removeLine(await readLines(userId), productId));
}

export async function getCart(): Promise<CartView> {
  const userId = await getUserId();
  const lines = await readLines(userId);
  const products = await fetchProducts(lines.map((l) => l.productId));
  const valid = reconcile(lines, products);
  const byId = new Map(products.map((p) => [p.id, p]));

  const items: CartItemView[] = valid.map((l) => {
    const p = byId.get(l.productId)!;
    return {
      productId: p.id,
      name: p.name,
      price: p.price,
      image: p.image,
      stock: p.stock,
      quantity: l.quantity,
      subtotal: Math.round(p.price * l.quantity * 100) / 100,
    };
  });

  const total = cartTotal(
    items.map((i) => ({
      productId: i.productId,
      quantity: i.quantity,
      price: i.price,
    })),
  );

  return { items, total };
}

export async function clearCart(userId: number): Promise<void> {
  await writeUserLines(userId, []);
}

// fonde il carrello ospite (cookie) in quello dell'utente al login
export async function mergeGuestCartIntoUser(userId: number): Promise<void> {
  const guest = await readGuestLines();
  if (guest.length === 0) return;
  const merged = mergeLines(await readUserLines(userId), guest);
  const products = await fetchProducts(merged.map((l) => l.productId));
  await writeUserLines(userId, reconcile(merged, products));
}
