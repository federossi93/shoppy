"use client";

import { useState } from "react";
import Modal from "./Modal";
import ProductForm from "./ProductForm";
import { createProduct } from "@/app/actions/products";

type Category = { id: number; name: string };

export default function AddProductButton({
  categories,
}: {
  categories: Category[];
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="inline-flex min-h-11 items-center rounded-full bg-accent px-5 text-xs font-medium uppercase tracking-[0.15em] text-paper shadow-sm transition-all hover:-translate-y-0.5 hover:bg-ink hover:shadow-md active:translate-y-0"
      >
        + Aggiungi
      </button>

      {open && (
        <Modal title="Nuovo prodotto" onClose={() => setOpen(false)}>
          <ProductForm
            action={createProduct}
            categories={categories}
            onSuccess={() => setOpen(false)}
          />
        </Modal>
      )}
    </>
  );
}
