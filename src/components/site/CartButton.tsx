import { Link } from "@tanstack/react-router";
import { ShoppingBag } from "lucide-react";
import { useCart } from "@/lib/cart";

export function CartButton() {
  const { count } = useCart();
  return (
    <Link
      to="/cart"
      aria-label={`Cart, ${count} ${count === 1 ? "item" : "items"}`}
      className="relative grid size-10 shrink-0 place-items-center rounded-full text-charcoal-foreground transition-colors hover:bg-charcoal-foreground/10 hover:text-accent"
    >
      <ShoppingBag className="size-5" />
      <span className="absolute -right-0.5 -top-0.5 grid min-w-5 place-items-center rounded-full bg-fire px-1 py-0.5 text-[10px] font-bold leading-none text-primary-foreground" aria-hidden="true">
        {count > 99 ? "99+" : count}
      </span>
    </Link>
  );
}
