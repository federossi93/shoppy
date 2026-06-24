import { notFound } from "next/navigation";
import { getProductById } from "@/lib/products";
import { getStockStatus } from "@/lib/availability";
import { getCart } from "@/lib/cart";
import ImageCarousel from "../../components/ImageCarousel";
import AddToCartButton from "../../components/AddToCartButton";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProductById(Number(id));

  if (!product) {
    notFound();
  }

  const cart = await getCart();
  const quantityInCart =
    cart.items.find((i) => i.productId === product.id)?.quantity ?? 0;

  const status = getStockStatus(product.stock);
  // copertina + galleria, scartando eventuali url nulli
  const images = [
    product.image,
    ...product.images.map((img) => img.url),
  ].filter((url): url is string => Boolean(url));

  return (
    <main className="mx-auto grid max-w-6xl gap-10 px-6 py-10 md:grid-cols-2">
      <ImageCarousel images={images} alt={product.name} />

      <div className="flex flex-col gap-5">
        {product.category && (
          <p className="text-[11px] uppercase tracking-[0.3em] text-muted">
            {product.category.name}
          </p>
        )}
        <h1 className="font-display text-4xl font-light text-ink">
          {product.name}
        </h1>
        <p className="text-2xl text-ink">&euro; {product.price.toFixed(2)}</p>

        <p
          className={`text-sm ${
            status.available ? "text-accent" : "text-muted"
          }`}
        >
          {status.available
            ? `${status.label} — ${product.stock} disponibili`
            : status.label}
        </p>

        {product.description && (
          <div className="border-t border-ink/10 pt-5">
            <p className="mb-2 text-[11px] uppercase tracking-[0.3em] text-muted">
              Descrizione
            </p>
            <p className="leading-relaxed text-muted">{product.description}</p>
          </div>
        )}

        {product.specs.length > 0 && (
          <div className="border-t border-ink/10 pt-5">
            <p className="mb-3 text-[11px] uppercase tracking-[0.3em] text-muted">
              Dettagli e specifiche
            </p>
            <dl className="space-y-2">
              {product.specs.map((spec) => (
                <div key={spec.id} className="flex justify-between gap-4">
                  <dt className="text-[11px] uppercase tracking-[0.2em] text-muted">
                    {spec.key}
                  </dt>
                  <dd className="text-sm text-right text-ink">{spec.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        <div className="mt-2 max-w-xs">
          <AddToCartButton
            productId={product.id}
            stock={product.stock}
            quantityInCart={quantityInCart}
          />
        </div>
      </div>
    </main>
  );
}
