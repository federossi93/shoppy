import Link from "next/link";
import AddToCartButton from "./AddToCartButton";

type Product = {
  id: number;
  name: string;
  price: number;
  description: string | null;
  image: string | null;
  stock: number;
};

export default function ProductCard({ product }: { product: Product }) {
  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-ink/10 bg-card">
      <Link href={`/prodotti/${product.id}`} className="block">
        <div className="aspect-square overflow-hidden bg-paper">
          {product.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.image}
              alt={product.name}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-sm text-muted">
              Nessuna immagine
            </div>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-5">
        <Link href={`/prodotti/${product.id}`}>
          <h3 className="font-display text-lg font-light text-ink transition-colors group-hover:text-accent">
            {product.name}
          </h3>
        </Link>
        {product.description && (
          <p className="line-clamp-2 text-sm text-muted">
            {product.description}
          </p>
        )}
        <p className="mt-1 text-base text-ink">€ {product.price.toFixed(2)}</p>
        <div className="mt-auto pt-3">
          <AddToCartButton productId={product.id} stock={product.stock} />
        </div>
      </div>
    </div>
  );
}
