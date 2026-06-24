# Cart Redesign — Amazon-style Layout

**Date:** 2026-06-24  
**Status:** Approved

## Overview

Redesign della pagina `/cart` da layout a colonna singola a layout a due colonne stile Amazon: lista articoli a sinistra, pannello riepilogo ordine sticky a destra. Aggiunta di una pagina placeholder `/checkout`.

## Layout

Contenitore `max-w-6xl` (coerente con la home). Griglia responsive:

- **Desktop (`lg`):** `grid-cols-[1fr_300px]` con `gap-8`
- **Mobile:** colonna singola, lista articoli seguita dal riepilogo

## Colonna sinistra — Lista articoli

- Titolo "Carrello" in Fraunces font, font-light, text-3xl
- Lista con `divide-y divide-ink/10`
- Ogni riga articolo:
  - Thumbnail `80×80` — `bg-white p-2 rounded-xl object-contain` (coerente con ProductCard)
  - Info: nome prodotto (Fraunces, font-light), prezzo unitario (muted)
  - Stepper quantità: `−  qty  +` con bottoni circolari (pattern esistente da `cart/page.tsx`)
  - Subtotal riga allineato a destra
  - Link "Rimuovi" in basso a destra, text-muted hover:text-accent

## Colonna destra — Pannello riepilogo (sticky)

Posizione: `sticky top-6` (rimane visibile durante lo scroll della lista).

Card: `rounded-2xl border border-ink/20 bg-card shadow-md p-6`

Contenuto dall'alto verso il basso:
1. Heading "Riepilogo ordine" — Fraunces, font-light, text-xl
2. `{n} articoli nel carrello` — text-sm, text-muted
3. Separatore `border-t border-ink/10`
4. Totale — Fraunces, text-2xl, font-light, allineato con label "Totale" a sinistra
5. Bottone "Procedi all'ordine" — full width, rounded-full, bg-accent, text-paper, uppercase tracking
6. Link "Continua lo shopping" → `/` — centrato, text-sm, text-muted, hover:text-accent

## Stato carrello vuoto

Invariato rispetto all'attuale: messaggio centrato + link "Continua lo shopping". Non viene mostrato il pannello riepilogo.

## Pagina `/checkout` (placeholder)

Nuova route `app/(shop)/checkout/page.tsx`.

Contenuto minimale:
- Layout centrato `max-w-2xl`
- Heading "Checkout" in Fraunces
- Messaggio "Funzionalità in arrivo" in text-muted
- Link "Torna al carrello" → `/cart`

Nessuna logica, nessun form — pura pagina placeholder.

## File coinvolti

- `app/(shop)/cart/page.tsx` — riscrittura del layout
- `app/(shop)/checkout/page.tsx` — nuovo file placeholder

## Fuori scope

- Logica di pagamento
- Form di spedizione/indirizzo
- Integrazione Stripe o altri gateway