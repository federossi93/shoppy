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
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-5">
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

      <p className="mb-3 text-xs text-muted sm:hidden">
        Scorri la tabella per vedere tutte le azioni →
      </p>
      <div className="overflow-x-auto rounded-2xl border border-ink/10 bg-card">
        <table className="min-w-[52rem] w-full text-left text-sm">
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
                  <div className="flex items-center justify-end gap-2">
                    {product.active ? (
                      <EditProductButton
                        product={product}
                        categories={categories}
                      />
                    ) : (
                      <form action={reactivateProduct.bind(null, product.id)}>
                        <button
                          type="submit"
                          className="admin-action"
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
