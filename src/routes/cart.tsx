import { createFileRoute, Link } from "@tanstack/react-router";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { pageHead } from "@/components/site/seo";
import { useCart } from "@/lib/cart";
import { VegMark } from "@/components/site/DishCard";

const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });

export const Route = createFileRoute("/cart")({
  head: () => pageHead("Your Cart", "Review your Sharma's Kulche order, update quantities and get ready for checkout."),
  component: CartPage,
});

function CartPage() {
  const { items, count, subtotalPaise, setQuantity, removeItem } = useCart();

  return (
    <section className="mx-auto min-h-[75svh] max-w-4xl px-4 pb-20 pt-28 sm:px-6 sm:pt-36">
      <p className="text-sm font-semibold uppercase tracking-[0.22em] text-primary">Your order</p>
      <h1 className="mt-2 text-5xl sm:text-6xl">Your cart</h1>
      {items.length === 0 ? (
        <div className="mt-10 rounded-[2rem] bg-card px-6 py-16 text-center shadow-soft">
          <ShoppingBag className="mx-auto size-12 text-primary" />
          <h2 className="mt-5 text-3xl">Your tawa is waiting</h2>
          <p className="mx-auto mt-3 max-w-md text-muted-foreground">Add fresh kulche, chaat, combos and lassi from our menu.</p>
          <Link to="/menu" className="mt-7 inline-flex rounded-full bg-fire px-7 py-3.5 font-semibold text-primary-foreground shadow-warm">Order Online</Link>
        </div>
      ) : (
        <div className="mt-10 overflow-hidden rounded-[2rem] bg-card shadow-soft">
          <ul className="divide-y divide-border">
            {items.map((item) => (
              <li key={item.id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                <div>
                  <div className="flex items-center gap-2"><VegMark /><h2 className="font-display text-2xl">{item.name}</h2></div>
                  <p className="mt-1 text-sm text-muted-foreground">{money.format(item.pricePaise / 100)} each</p>
                </div>
                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <div className="flex items-center rounded-full border border-border">
                    <button onClick={() => setQuantity(item.id, item.qty - 1)} className="grid size-10 place-items-center" aria-label={`Reduce ${item.name} quantity`}><Minus className="size-4" /></button>
                    <span className="w-8 text-center font-semibold" aria-label={`Quantity ${item.qty}`}>{item.qty}</span>
                    <button onClick={() => setQuantity(item.id, item.qty + 1)} className="grid size-10 place-items-center" aria-label={`Increase ${item.name} quantity`}><Plus className="size-4" /></button>
                  </div>
                  <p className="w-24 text-right font-semibold">{money.format(item.pricePaise * item.qty / 100)}</p>
                  <button onClick={() => removeItem(item.id)} className="grid size-10 place-items-center rounded-full text-destructive hover:bg-destructive/10" aria-label={`Remove ${item.name}`}><Trash2 className="size-4" /></button>
                </div>
              </li>
            ))}
          </ul>
          <div className="bg-muted/60 p-6">
            <div className="flex justify-between text-lg font-semibold"><span>Items subtotal ({count})</span><span>{money.format(subtotalPaise / 100)}</span></div>
            <p className="mt-2 text-sm text-muted-foreground">Prices inclusive of GST. No packaging charges.</p>
            <Link to="/menu" className="mt-5 inline-flex font-semibold text-secondary underline-offset-4 hover:underline">Continue ordering</Link>
          </div>
        </div>
      )}
    </section>
  );
}
