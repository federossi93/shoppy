"use client";

import { useState } from "react";

export default function ImageCarousel({
  images,
  alt,
}: {
  images: string[];
  alt: string;
}) {
  const [current, setCurrent] = useState(0);

  if (images.length === 0) {
    return (
      <div className="flex aspect-square w-full items-center justify-center rounded-2xl border border-ink/10 bg-card text-muted">
        Nessuna immagine
      </div>
    );
  }

  const prev = () =>
    setCurrent((c) => (c === 0 ? images.length - 1 : c - 1));
  const next = () =>
    setCurrent((c) => (c === images.length - 1 ? 0 : c + 1));

  return (
    <div className="flex flex-col gap-4">
      <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-2xl border border-ink/10 bg-white p-8">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={images[current]}
          alt={alt}
          className="h-full w-auto max-w-full object-contain"
        />

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label="Immagine precedente"
              className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-paper/80 px-3 py-2 text-ink backdrop-blur transition-colors hover:text-accent"
            >
              &lsaquo;
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Immagine successiva"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-paper/80 px-3 py-2 text-ink backdrop-blur transition-colors hover:text-accent"
            >
              &rsaquo;
            </button>
          </>
        )}
      </div>

      {images.length > 1 && (
        <div className="flex justify-center gap-2">
          {images.map((url, i) => (
            <button
              key={`${i}-${url}`}
              type="button"
              onClick={() => setCurrent(i)}
              aria-label={`Vai alla immagine ${i + 1}`}
              className={`h-2 w-2 rounded-full transition-colors ${
                i === current ? "bg-accent" : "bg-ink/20"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
