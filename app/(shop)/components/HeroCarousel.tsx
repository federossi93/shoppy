"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";

export type HeroProduct = {
  id: number;
  name: string;
  price: number;
  image: string;
  category: string;
};

export default function HeroCarousel({ products }: { products: HeroProduct[] }) {
  const [current, setCurrent] = useState(0);
  const product = products[current];

  if (!product) return null;

  const previous = () =>
    setCurrent((index) => (index - 1 + products.length) % products.length);
  const next = () => setCurrent((index) => (index + 1) % products.length);

  return (
    <section className="px-4 py-4 sm:px-6 sm:py-6" aria-label="Prodotti in evidenza">
      <div className="mx-auto grid max-w-7xl overflow-hidden rounded-[2rem] bg-graphite text-paper lg:min-h-[39rem] lg:grid-cols-[0.92fr_1.08fr]">
        <div className="relative z-10 flex flex-col justify-between gap-12 px-6 py-10 sm:px-10 sm:py-12 lg:px-14 lg:py-16">
          <p className="flex items-center gap-3 text-[10px] uppercase tracking-[0.28em] text-paper/55">
            <span className="h-px w-8 bg-accent" /> In evidenza · 2026
          </p>
          <div>
            <h1 className="max-w-xl font-display text-[clamp(3.2rem,8vw,6.8rem)] font-light leading-[0.9] tracking-[-0.045em]">
              Oggetti per vivere meglio<span className="text-accent">.</span>
            </h1>
            <p className="mt-7 max-w-md text-base leading-7 text-paper/65">
              Tecnologia, luce e materia. Una selezione essenziale pensata
              per gli spazi in cui passi davvero il tuo tempo.
            </p>
            <Link
              href="#prodotti"
              className="mt-8 inline-flex min-h-12 items-center rounded-full bg-accent px-7 text-xs font-medium uppercase tracking-[0.16em] transition-colors hover:bg-paper hover:text-ink"
            >
              Scopri i prodotti ↓
            </Link>
          </div>
          <div className="flex items-end justify-between gap-6 border-t border-paper/15 pt-6">
            <p className="text-sm text-paper/55">Design indipendente</p>
            <div className="flex gap-2" aria-label="Seleziona prodotto">
              {products.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCurrent(index)}
                  aria-label={`Mostra ${item.name}`}
                  aria-current={index === current ? "true" : undefined}
                  className={`h-2 rounded-full transition-all ${
                    index === current
                      ? "w-7 bg-accent"
                      : "w-2 bg-paper/30 hover:bg-paper/60"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="relative min-h-[23rem] overflow-hidden bg-sand sm:min-h-[30rem] lg:min-h-full">
          <div key={product.id} className="fade-up absolute inset-0">
            <Image
              src={product.image}
              alt={product.name}
              fill
              loading="eager"
              fetchPriority={current === 0 ? "high" : "auto"}
              sizes="(max-width: 1024px) 100vw, 55vw"
              className="object-cover"
            />
          </div>

          <div className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-3 sm:inset-x-8 sm:bottom-8">
            <Link
              href={`/prodotti/${product.id}`}
              className="min-w-0 flex-1 rounded-2xl border border-white/40 bg-paper/90 p-4 text-ink shadow-lg backdrop-blur sm:max-w-sm"
              aria-live="polite"
            >
              <span className="block text-[10px] uppercase tracking-[0.2em] text-muted">
                {product.category} · {String(current + 1).padStart(2, "0")}/
                {String(products.length).padStart(2, "0")}
              </span>
              <span className="mt-1 flex items-baseline justify-between gap-4">
                <span className="truncate font-display text-xl font-light">
                  {product.name}
                </span>
                <span className="shrink-0 text-sm text-accent">
                  € {product.price.toFixed(2)}
                </span>
              </span>
            </Link>

            {products.length > 1 && (
              <div className="flex shrink-0 gap-2">
                <button
                  type="button"
                  onClick={previous}
                  aria-label="Prodotto precedente"
                  className="grid size-12 place-items-center rounded-full bg-graphite text-paper shadow-lg transition-colors hover:bg-accent"
                >
                  <ArrowLeft aria-hidden="true" size={18} />
                </button>
                <button
                  type="button"
                  onClick={next}
                  aria-label="Prodotto successivo"
                  className="grid size-12 place-items-center rounded-full bg-accent text-paper shadow-lg transition-colors hover:bg-graphite"
                >
                  <ArrowRight aria-hidden="true" size={18} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
