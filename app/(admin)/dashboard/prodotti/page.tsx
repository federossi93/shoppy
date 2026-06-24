import Link from "next/link";
import { requireAdmin } from "@/lib/auth-guard";
import { getAllProducts } from "@/lib/products";
import { getCategories } from "@/lib/categories";
import { reactivateProduct } from "@/app/actions/products";
import AddProductButton from "./AddProductButton";
import EditProductButton from "./EditProductButton";
import DeleteProductButton from "./DeleteProductButton";

export default async function ProdottiPage() {
  await requireAdmin();
  const products = await getAllProducts();
  const categories = await getCategories();

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <Link
        href="/dashboard"
        className="mb-6 inline-flex items-center gap-2 rounded-full border border-ink/20 bg-white px-4 py-1.5 text-sm text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper"
      >
        ← Dashboard
      </Link>

      <header className="mb-8 flex items-center justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.3em] text-muted">
            Catalogo
          </p>
          <h1 className="mt-1 font-display text-3xl font-light text-ink">
            Prodotti
          </h1>
        </div>
        <AddProductButton categories={categories} />
      </header>

      <div className="overflow-hidden rounded-2xl border border-ink/10 bg-card">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-ink/10 text-[11px] uppercase tracking-[0.15em] text-muted">
            <tr>
              <th className="px-5 py-3 font-medium">Nome</th>
              <th className="px-5 py-3 font-medium">Prezzo</th>
              <th className="px-5 py-3 font-medium">Stock</th>
              <th className="px-5 py-3 font-medium">Categoria</th>
              <th className="px-5 py-3 text-right font-medium">Azioni</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr
                key={product.id}
                className={`border-b border-ink/5 last:border-0 ${
                  product.active ? "" : "opacity-50"
                }`}
              >
                <td className="px-5 py-4 text-ink">
                  {product.name}
                  {!product.active && (
                    <span className="ml-2 rounded-full border border-ink/15 px-2 py-0.5 text-[10px] uppercase tracking-[0.15em] text-muted">
                      Disattivato
                    </span>
                  )}
                </td>
                <td className="px-5 py-4 text-ink">
                  € {product.price.toFixed(2)}
                </td>
                <td className="px-5 py-4 text-muted">{product.stock}</td>
                <td className="px-5 py-4 text-muted">
                  {product.category?.name ?? "—"}
                </td>
                <td className="px-5 py-4 text-right">
                  <div className="flex items-center justify-end gap-4">
                    {product.active ? (
                      <EditProductButton
                        product={product}
                        categories={categories}
                      />
                    ) : (
                      <form action={reactivateProduct.bind(null, product.id)}>
                        <button
                          type="submit"
                          className="text-xs uppercase tracking-[0.15em] text-ink transition-colors hover:text-accent"
                        >
                          Riattiva
                        </button>
                      </form>
                    )}
                    <DeleteProductButton product={product} />
                  </div>
                </td>
              </tr>
            ))}

            {products.length === 0 && (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-muted">
                  Nessun prodotto. Aggiungine uno.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
