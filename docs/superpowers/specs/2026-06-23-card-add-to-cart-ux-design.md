# Design: UX "Aggiungi al carrello" sulle card prodotto

Data: 2026-06-23
Stato: approvato, pronto per il piano di implementazione

## Obiettivo

Migliorare la UX delle card prodotto (home e dettaglio). Quando un prodotto è nel
carrello, il bottone "Aggiungi al carrello" si trasforma in uno stepper di quantità
e compare un badge "Nel carrello" sulla card. Gli aggiornamenti di quantità sono
ottimistici (risposta istantanea, alla Amazon/Shopify).

## Ricerca (best practice)

Da Baymard Institute e analisi di store (Amazon, grocery):

- Prima dell'aggiunta: bottone statico "Aggiungi al carrello".
- Dopo l'aggiunta: il bottone **si trasforma** nello stepper di quantità — la
  trasformazione stessa è la conferma (nessun toast separato necessario).
- Lo stepper permette di vedere a colpo d'occhio cosa è già nel carrello mentre si
  naviga la lista.
- A quantità 0 → l'articolo viene rimosso.
- Feedback: stato disabilitato quando esaurito.

Fonti:
- https://baymard.com/blog/grocery-add-to-cart-buttons
- https://medium.com/@alisonrenzigaddis/quantity-interaction-options-and-which-is-best-for-your-e-commerce-business-ac56ad9efa06
- https://scandiweb.com/blog/add-to-cart-best-practices-in-2022-nudging-prospects-to-buy/

## Decisioni

1. **Stato reale dal server** (non solo client): la quantità nel carrello viene
   letta da `getCart()` e passata alle card, così badge e stepper sono coerenti
   anche dopo un reload.
2. **Aggiornamenti ottimistici** per i +/− con `useOptimistic`: la UI aggiorna il
   numero subito, la Server Action gira in sottofondo, rollback automatico in caso
   di errore.
3. **Testo badge:** "Nel carrello".
4. **A quantità 0** → l'articolo viene rimosso (torna il bottone "Aggiungi").
5. Il componente viene usato **sia in home che nella pagina di dettaglio**: entrambe
   passano la quantità corrente, così il comportamento è coerente.

## Architettura

### Flusso dati

- `app/(shop)/(home)/page.tsx`: oltre a `getProducts()`, chiama `getCart()`,
  costruisce una mappa `productId → quantità` e passa `quantityInCart` a ogni
  `ProductCard`.
- `app/(shop)/prodotti/[id]/page.tsx`: chiama `getCart()`, ricava la quantità del
  prodotto corrente e la passa al bottone.
- Nessuna modifica al servizio `lib/cart.ts`: si riusa `getCart()`.

### Componenti

**`ProductCard`** (Server Component) — nuova prop `quantityInCart: number`:
- Se `> 0`, mostra un **badge** in alto a destra sull'immagine: pillola con icona
  `ShoppingBag` (lucide-react) e testo "Nel carrello".
- Passa `quantityInCart` ad `AddToCartButton`.

**`AddToCartButton`** (Client Component) — riscritto, props
`{ productId: number; stock: number; quantityInCart: number }`:
- Stato locale ottimistico: `useOptimistic(quantityInCart)` + `useTransition`.
- `quantityInCart === 0`: bottone pieno "Aggiungi al carrello"; disabilitato (e
  testo "Esaurito") se `stock <= 0`; al click imposta quantità 1.
- `quantityInCart > 0`: riga con etichetta "Aggiunto al carrello" a sinistra e
  stepper `[ − N + ]` a destra.
  - `−`: imposta quantità `N-1` (a `N=1` rimuove → torna al bottone "Aggiungi").
  - `+`: imposta quantità `N+1`; disabilitato quando `N >= stock`.
- Ogni azione: dentro `startTransition`, prima `setOptimisticQty(nuovaQty)`, poi
  `await setCartQuantity(productId, nuovaQty)`.

### Server Action

Nuova action programmatica (chiamata da onClick, non via FormData) in
`app/actions/cart.ts`:

```
setCartQuantity(productId: number, quantity: number): Promise<void>
  - valida productId
  - await updateItem(productId, quantity)   // updateItem gestisce qty<=0 → rimozione e cap stock
  - revalidatePath("/cart"); revalidatePath("/", "layout")
```

Le action esistenti `addToCart`, `updateCartItem`, `removeCartItem` restano per la
pagina carrello (form actions). Lo stepper delle card usa solo `setCartQuantity`.

## Tradeoff noto

Il **badge** è server-driven (presenza basata su `quantityInCart` dal server),
mentre lo **stepper** è ottimistico. Alla primissima aggiunta (0→1) lo stepper
appare all'istante, il badge compare al `revalidate` (~200ms dopo). È uno sfasamento
minimo e accettabile; il badge indica solo la presenza nel carrello, non il numero.

## Testing

Comportamento prevalentemente UI/client (nessuna infrastruttura React testing nel
progetto). Verifica via `tsc --noEmit`, `next build` e prova manuale nel browser:
- prodotto non in carrello → bottone "Aggiungi"; click → diventa stepper a 1 +
  badge sulla card;
- `+`/`−` cambiano il numero istantaneamente; `+` si blocca allo stock; `−` a 1
  rimuove e fa riapparire "Aggiungi";
- ricaricando la home, i prodotti già nel carrello mostrano subito stepper + badge.

## Fuori scope

- Campo di input testuale per digitare la quantità (Baymard lo cita come opzione
  superiore allo stepper per grandi quantità) — eventuale miglioria futura.
- Badge ottimistico sincronizzato con lo stepper.
