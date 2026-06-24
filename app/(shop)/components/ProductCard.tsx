import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import AddToCartButton from "./AddToCartButton";

type Product = {
  id: number;
  name: string;
  price: number;
  description: string | null;
  image: string | null;
  stock: number;
};

export default function ProductCard({
  product,
  quantityInCart,
}: {
  product: Product;
  quantityInCart: number;
}) {
  return (
    <div className="group flex flex-col bg-white transition-shadow hover:shadow-lg">
      <Link href={`/prodotti/${product.id}`} className="block">
        <div className="relative flex h-52 w-full items-center justify-center overflow-hidden bg-white p-6">
          {quantityInCart > 0 && (
            <span className="absolute right-2 top-2 z-10 flex items-center gap-1 rounded-full bg-ink/85 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.1em] text-paper backdrop-blur">
              <ShoppingBag size={12} strokeWidth={2} />
              Nel carrello
            </span>
          )}
          {product.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.image}
              alt={product.name}
              className="h-full w-auto max-w-full object-contain transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-sm text-muted">
              Nessuna immagine
            </div>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col gap-1.5 border-t border-ink/10 px-4 py-3">
        <Link href={`/prodotti/${product.id}`}>
          <h3 className="line-clamp-2 text-sm text-ink transition-colors hover:text-accent">
            {product.name}
          </h3>
        </Link>

        {/* stelle fake */}
        <div className="flex items-center gap-1.5">
          <span className="text-sm text-accent">★★★★☆</span>
          <span className="text-xs text-muted">(128)</span>
        </div>

        <p className="text-xl font-bold text-ink">
          € {product.price.toFixed(2)}
        </p>

        <p className="text-xs text-muted">Spedizione GRATUITA</p>

        <div className="pt-2">
          <AddToCartButton
            productId={product.id}
            stock={product.stock}
            quantityInCart={quantityInCart}
          />
        </div>
      </div>
    </div>
  );
}
