import { getProducts } from "@/lib/products";
import { getCart } from "@/lib/cart";
import { getCategories } from "@/lib/categories";
import { parseProductFilters } from "@/lib/product-filters";
import ProductCard from "../components/ProductCard";
import HeroCarousel from "../components/HeroCarousel";
import ProductFilters from "../components/ProductFilters";

type HomeProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function Home({ searchParams }: HomeProps) {
  const filters = parseProductFilters(await searchParams);
  const [products, allProducts, cart, categories] = await Promise.all([
    getProducts(filters),
    getProducts(),
    getCart(),
    getCategories(),
  ]);
  const quantities = new Map(cart.items.map((i) => [i.productId, i.quantity]));
  const carouselProducts = allProducts
    .flatMap((product) =>
      product.image && product.stock > 0
        ? [
            {
              id: product.id,
              name: product.name,
              price: product.price,
              image: product.image,
              category: product.category?.name ?? "Oggetti",
            },
          ]
        : [],
    )
    .slice(0, 6);

  return (
    <main>
      <HeroCarousel products={carouselProducts} />

      <section
        id="prodotti"
        className="scroll-mt-28 px-5 py-20 sm:px-6 sm:py-28"
      >
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 flex flex-col gap-5 border-b border-ink/15 pb-7 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[10px] uppercase tracking-[0.28em] text-accent">
                Catalogo
              </p>
              <h2 className="mt-3 font-display text-[clamp(2.5rem,6vw,4.8rem)] font-light leading-none tracking-[-0.035em] text-ink">
                Tutti i prodotti
              </h2>
            </div>
            <p className="max-w-md text-sm leading-6 text-muted sm:text-right">
              {allProducts.length} prodotti, {categories.length} categorie. Forme
              utili, materiali onesti e dettagli scelti con cura.
            </p>
          </div>

          <div className="grid gap-8 lg:grid-cols-[15rem_minmax(0,1fr)] xl:grid-cols-[16rem_minmax(0,1fr)]">
            <ProductFilters categories={categories} filters={filters} />

            <div className="min-w-0">
              <div className="mb-7 flex items-center justify-between border-b border-ink/10 pb-4 text-sm text-muted">
                <p>
                  {products.length} {products.length === 1 ? "prodotto" : "prodotti"}
                </p>
                {(filters.query || filters.category || filters.price || filters.inStock) && (
                  <p className="text-xs uppercase tracking-[0.14em] text-accent">
                    {filters.query ? `Risultati per “${filters.query}”` : "Filtri attivi"}
                  </p>
                )}
              </div>

              {products.length === 0 ? (
                <div className="rounded-2xl border border-ink/10 bg-card px-6 py-12 text-center text-muted">
                  Nessun prodotto corrisponde alla ricerca o ai filtri selezionati.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">
                  {products.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      quantityInCart={quantities.get(product.id) ?? 0}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section id="chi-siamo" className="scroll-mt-24 px-4 pb-4 sm:px-6 sm:pb-6">
        <div className="mx-auto grid max-w-7xl overflow-hidden rounded-[2rem] bg-accent text-paper lg:grid-cols-2">
          <div className="px-6 py-12 sm:px-10 sm:py-16 lg:px-14">
            <p className="text-[10px] uppercase tracking-[0.28em] text-paper/65">
              Perché Shoppy
            </p>
            <h2 className="mt-5 max-w-xl font-display text-[clamp(2.8rem,6vw,5.5rem)] font-light leading-[0.95] tracking-[-0.04em]">
              Meno cose. Scelte meglio.
            </h2>
          </div>
          <div className="flex items-end border-t border-paper/20 px-6 py-12 sm:px-10 lg:border-l lg:border-t-0 lg:px-14">
            <p className="max-w-lg text-lg leading-8 text-paper/80">
              Crediamo negli oggetti che non chiedono attenzione, ma la
              ricompensano: semplici da usare, piacevoli da toccare, fatti per
              restare.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
