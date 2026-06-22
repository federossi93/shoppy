import { getProducts } from "@/lib/products";
import ProductCard from "../components/ProductCard";

export default async function Home() {
  const products = await getProducts();

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="mb-8 font-display text-3xl font-light text-ink">
        I nostri prodotti
      </h1>

      {products.length === 0 ? (
        <p className="text-muted">Nessun prodotto disponibile al momento.</p>
      ) : (
        <div className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </main>
  );
}
