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
        className="rounded-full bg-accent px-5 py-2 text-xs font-medium uppercase tracking-[0.15em] text-paper transition-colors hover:bg-ink"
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
