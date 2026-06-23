// Logica pura del carrello: nessun accesso a DB, cookie o sessione.
// Lavora su semplici array di righe → facilmente testabile a unità.

export type CartLine = { productId: number; quantity: number };

// upsert: se il prodotto è già presente somma la quantità, altrimenti lo aggiunge in coda
export function addLine(
  lines: CartLine[],
  productId: number,
  quantity: number,
): CartLine[] {
  const existing = lines.find((l) => l.productId === productId);
  if (existing) {
    return lines.map((l) =>
      l.productId === productId ? { ...l, quantity: l.quantity + quantity } : l,
    );
  }
  return [...lines, { productId, quantity }];
}

// imposta la quantità; quantità <= 0 rimuove la riga
export function setLine(
  lines: CartLine[],
  productId: number,
  quantity: number,
): CartLine[] {
  if (quantity <= 0) return removeLine(lines, productId);
  const existing = lines.find((l) => l.productId === productId);
  if (existing) {
    return lines.map((l) => (l.productId === productId ? { ...l, quantity } : l));
  }
  return [...lines, { productId, quantity }];
}

export function removeLine(lines: CartLine[], productId: number): CartLine[] {
  return lines.filter((l) => l.productId !== productId);
}

// fonde due liste sommando le quantità dei prodotti coincidenti
export function mergeLines(base: CartLine[], extra: CartLine[]): CartLine[] {
  let result = base;
  for (const line of extra) {
    result = addLine(result, line.productId, line.quantity);
  }
  return result;
}

export type ProductInfo = { id: number; stock: number; active: boolean };
export type PricedLine = { productId: number; quantity: number; price: number };

// scarta prodotti mancanti/inattivi/esauriti e tappa la quantità allo stock
export function reconcile(
  lines: CartLine[],
  products: ProductInfo[],
): CartLine[] {
  const byId = new Map(products.map((p) => [p.id, p]));
  const result: CartLine[] = [];
  for (const line of lines) {
    const product = byId.get(line.productId);
    if (!product || !product.active || product.stock <= 0) continue;
    const quantity = Math.min(line.quantity, product.stock);
    if (quantity <= 0) continue;
    result.push({ productId: line.productId, quantity });
  }
  return result;
}

// totale del carrello, arrotondato ai centesimi per evitare errori float
export function cartTotal(lines: PricedLine[]): number {
  const sum = lines.reduce((acc, l) => acc + l.price * l.quantity, 0);
  return Math.round(sum * 100) / 100;
}
