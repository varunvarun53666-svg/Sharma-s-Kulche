import { Link, useLocation } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { Logo } from "./Logo";
import { CartButton } from "./CartButton";
import { useCateringModal } from "./CateringModal";

export const navLinks = [
  { to: "/", label: "Home" },
  { to: "/menu", label: "Menu" },
  { to: "/locations", label: "Locations" },
  { to: "/reviews", label: "Reviews" },
  { to: "/franchise", label: "Franchise" },
  { to: "/contact", label: "Contact" },
] as const;

export function Navbar() {
  const pathname = useLocation({ select: (location) => location.pathname });
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const { openCatering } = useCateringModal();

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const dark = solid || open || pathname === "/cart" || pathname === "/auth" || pathname.startsWith("/admin");
  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${dark ? "bg-charcoal/95 shadow-soft backdrop-blur-md" : "bg-linear-to-b from-charcoal/70 to-transparent"}`}>
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:h-20 sm:px-6" aria-label="Main navigation">
        <Logo light />
        <ul className="hidden items-center gap-0 xl:flex">
          {navLinks.map((link) => (
            <li key={link.to}>
              <Link
                to={link.to}
                className="rounded-full px-3 py-2 text-sm font-medium text-charcoal-foreground/85 transition-colors hover:text-accent"
                activeProps={{ className: "!text-accent" }}
                activeOptions={{ exact: true }}
              >
                {link.label}
              </Link>
            </li>
          ))}
          <li>
            <button onClick={openCatering} className="rounded-full px-3 py-2 text-sm font-medium text-charcoal-foreground/85 transition-colors hover:text-accent">
              Catering &amp; Bulk Orders
            </button>
          </li>
        </ul>
        <div className="flex items-center gap-1 sm:gap-2">
          <Link to="/menu" className="hidden rounded-full bg-fire px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-warm transition-transform hover:scale-105 sm:inline-flex">
            Order Online
          </Link>
          <CartButton />
          <button className="rounded-full p-2 text-charcoal-foreground xl:hidden" onClick={() => setOpen(!open)} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open}>
            {open ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>
        </div>
      </nav>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="max-h-[calc(100svh-4rem)] overflow-y-auto px-4 pb-6 xl:hidden">
            <ul>
              {navLinks.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} onClick={() => setOpen(false)} className="block border-b border-charcoal-foreground/10 py-3 font-display text-2xl text-charcoal-foreground" activeProps={{ className: "!text-primary" }} activeOptions={{ exact: true }}>
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <button onClick={() => { setOpen(false); openCatering(); }} className="block w-full border-b border-charcoal-foreground/10 py-3 text-left font-display text-2xl text-charcoal-foreground">
                  Catering &amp; Bulk Orders
                </button>
              </li>
            </ul>
            <Link to="/menu" onClick={() => setOpen(false)} className="mt-5 flex justify-center rounded-full bg-fire px-7 py-3.5 font-semibold text-primary-foreground shadow-warm">
              Order Online
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
