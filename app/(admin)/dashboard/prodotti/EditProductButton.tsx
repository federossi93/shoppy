"use client";

import { useState } from "react";
import Modal from "./Modal";
import ProductForm from "./ProductForm";
import { updateProduct } from "@/app/actions/products";

type Category = { id: number; name: string };

type Product = {
  id: number;
  name: string;
  price: number;
  stock: number;
  description: string | null;
  image: string | null;
  categoryId: number | null;
  specs: { key: string; value: string; order: number }[];
};

export default function EditProductButton({
  product,
  categories,
}: {
  product: Product;
  categories: Category[];
}) {
  const [open, setOpen] = useState(false);

  // .bind precompila il primo argomento (id): updateWithId(prevState, formData)
  const updateWithId = updateProduct.bind(null, product.id);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="text-xs uppercase tracking-[0.15em] text-ink transition-colors hover:text-accent"
      >
        Modifica
      </button>

      {open && (
        <Modal title="Modifica prodotto" onClose={() => setOpen(false)}>
          <ProductForm
            action={updateWithId}
            categories={categories}
            product={product}
            onSuccess={() => setOpen(false)}
          />
        </Modal>
      )}
    </>
  );
}
