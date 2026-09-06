import Image from "next/image";
import Link from "next/link";
import AddToCartButton from "./AddToCartButton";

type Product = {
  id: number;
  name: string;
  price: number;
  description: string | null;
  image: string | null;
  stock: number;
  category: { name: string } | null;
};

export default function ProductCard({
  product,
  quantityInCart,
  eager = false,
}: {
  product: Product;
  quantityInCart: number;
  eager?: boolean;
}) {
  return (
    <article className="group flex min-w-0 flex-col">
      <Link href={`/prodotti/${product.id}`} className="block overflow-hidden rounded-[1.6rem] bg-sand">
        <div className="relative aspect-square w-full overflow-hidden">
          {quantityInCart > 0 && (
            <span className="absolute right-4 top-4 z-10 rounded-full bg-graphite/90 px-3 py-1.5 text-[9px] font-medium uppercase tracking-[0.16em] text-paper backdrop-blur">
              Nel carrello
            </span>
          )}
          {product.image ? (
            <Image
              src={product.image}
              alt={product.name}
              fill
              loading={eager ? "eager" : "lazy"}
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-sm text-muted">
              Nessuna immagine
            </div>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col pt-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[9px] uppercase tracking-[0.22em] text-muted">
              {product.category?.name ?? "Oggetti"}
            </p>
            <Link href={`/prodotti/${product.id}`}>
              <h3 className="mt-1 font-display text-2xl font-light tracking-[-0.02em] text-ink transition-colors hover:text-accent">
                {product.name}
              </h3>
            </Link>
          </div>
          <p className="shrink-0 text-sm font-medium text-ink">
            € {product.price.toFixed(2)}
          </p>
        </div>

        <p className="mt-3 line-clamp-2 min-h-12 text-sm leading-6 text-muted">
          {product.description}
        </p>

        <div className="mt-auto pt-5">
          <AddToCartButton
            productId={product.id}
            stock={product.stock}
            quantityInCart={quantityInCart}
          />
        </div>
      </div>
    </article>
  );
}
