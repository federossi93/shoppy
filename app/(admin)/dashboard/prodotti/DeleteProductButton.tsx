"use client";

import { useActionState, useEffect, useState } from "react";
import Modal from "./Modal";
import { removeProduct } from "@/app/actions/products";

type Product = {
  id: number;
  name: string;
  active: boolean;
};

const selectClass =
  "w-full rounded-lg border border-ink/15 bg-paper px-3 py-2 text-sm text-ink outline-none transition-colors focus:border-accent";

// form interno: gestisce useActionState e chiude la modale a operazione riuscita
function DeleteConfirmForm({
  product,
  onSuccess,
}: {
  product: Product;
  onSuccess: () => void;
}) {
  // .bind precompila l'id: removeWithId(prevState, formData)
  const removeWithId = removeProduct.bind(null, product.id);
  const [state, formAction, pending] = useActionState(removeWithId, undefined);

  // a operazione riuscita: chiudi la modale (tramite la prop, come ProductForm)
  useEffect(() => {
    if (state?.success) onSuccess();
  }, [state, onSuccess]);

  return (
    <form action={formAction} className="space-y-5">
      <p className="text-sm text-muted">
        Cosa vuoi fare con «<span className="text-ink">{product.name}</span>»?
      </p>

      {product.active ? (
        <select name="mode" defaultValue="deactivate" className={selectClass}>
          <option value="deactivate">
            Disattiva — rimuovi dallo shop (recuperabile)
          </option>
          <option value="delete">
            Elimina definitivamente — irreversibile
          </option>
        </select>
      ) : (
        <>
          <input type="hidden" name="mode" value="delete" />
          <p className="text-sm text-ink">
            Il prodotto è già disattivato. Verrà eliminato definitivamente dal
            database e non sarà più recuperabile.
          </p>
        </>
      )}

      <div className="flex gap-3">
        <button
          type="button"
          onClick={onSuccess}
          className="flex-1 rounded-full border border-ink/15 py-3 text-sm text-ink transition-colors hover:border-accent"
        >
          Annulla
        </button>
        <button
          type="submit"
          disabled={pending}
          className="flex-1 rounded-full bg-accent py-3 text-sm font-medium text-paper transition-colors hover:bg-ink disabled:opacity-60"
        >
          {pending ? "Attendi…" : "Conferma"}
        </button>
      </div>
    </form>
  );
}

export default function DeleteProductButton({
  product,
}: {
  product: Product;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="text-xs uppercase tracking-[0.15em] text-muted transition-colors hover:text-accent"
      >
        Elimina
      </button>

      {open && (
        <Modal title="Elimina prodotto" onClose={() => setOpen(false)}>
          <DeleteConfirmForm product={product} onSuccess={() => setOpen(false)} />
        </Modal>
      )}
    </>
  );
}
