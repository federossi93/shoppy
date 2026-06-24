"use client";

import { useActionState, useEffect } from "react";
import type { ProductFormState } from "@/app/actions/products";

type Category = { id: number; name: string };

type Product = {
  name: string;
  price: number;
  stock: number;
  description: string | null;
  image: string | null;
  categoryId: number | null;
  specs?: { key: string; value: string; order: number }[];
};

const inputClass =
  "w-full rounded-lg border border-ink/15 bg-paper px-3 py-2 text-sm text-ink outline-none transition-colors focus:border-accent";
const labelClass =
  "mb-1.5 block text-[11px] uppercase tracking-[0.2em] text-muted";

export default function ProductForm({
  action,
  categories,
  product,
  onSuccess,
}: {
  action: (
    prevState: unknown,
    formData: FormData,
  ) => Promise<ProductFormState>;
  categories: Category[];
  product?: Product;
  onSuccess: () => void;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);

  useEffect(() => {
    if (state?.success) onSuccess();
  }, [state, onSuccess]);

  const specsDefaultValue =
    product?.specs
      ?.slice()
      .sort((a, b) => a.order - b.order)
      .map((s) => `${s.key}: ${s.value}`)
      .join("\n") ?? "";

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label htmlFor="name" className={labelClass}>
          Nome
        </label>
        <input
          id="name"
          name="name"
          type="text"
          defaultValue={product?.name}
          className={inputClass}
        />
        {state?.errors?.name && (
          <p className="mt-1 text-xs text-accent">{state.errors.name[0]}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="price" className={labelClass}>
            Prezzo (€)
          </label>
          <input
            id="price"
            name="price"
            type="number"
            step="0.01"
            defaultValue={product?.price}
            className={inputClass}
          />
          {state?.errors?.price && (
            <p className="mt-1 text-xs text-accent">{state.errors.price[0]}</p>
          )}
        </div>

        <div>
          <label htmlFor="stock" className={labelClass}>
            Stock
          </label>
          <input
            id="stock"
            name="stock"
            type="number"
            defaultValue={product?.stock}
            className={inputClass}
          />
          {state?.errors?.stock && (
            <p className="mt-1 text-xs text-accent">{state.errors.stock[0]}</p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="categoryId" className={labelClass}>
          Categoria
        </label>
        <select
          id="categoryId"
          name="categoryId"
          defaultValue={product?.categoryId ?? ""}
          className={inputClass}
        >
          <option value="">Nessuna categoria</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="description" className={labelClass}>
          Descrizione
        </label>
        <textarea
          id="description"
          name="description"
          rows={3}
          defaultValue={product?.description ?? ""}
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="image" className={labelClass}>
          Immagine (URL)
        </label>
        <input
          id="image"
          name="image"
          type="text"
          defaultValue={product?.image ?? ""}
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="specs" className={labelClass}>
          Specifiche
        </label>
        <textarea
          id="specs"
          name="specs"
          rows={4}
          defaultValue={specsDefaultValue}
          placeholder={"Materiale: Alluminio\nPeso: 1.2 kg\nColore: Nero"}
          className={inputClass}
        />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-full bg-accent py-3 text-sm font-medium tracking-wide text-paper transition-colors hover:bg-ink disabled:opacity-60"
      >
        {pending ? "Salvataggio…" : "Salva"}
      </button>
    </form>
  );
}