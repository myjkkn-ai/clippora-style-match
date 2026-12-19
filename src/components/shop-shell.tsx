import { Link } from "@tanstack/react-router";
import { Bot, Grid2X2, Home, ScanLine, ShoppingBag, User } from "lucide-react";
import type { ReactNode } from "react";
import { useCart } from "@/lib/clips-store";

export function ShopShell({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className="min-h-screen bg-secondary">
      <div className={`mx-auto min-h-screen max-w-md bg-soft pb-28 md:max-w-3xl lg:max-w-6xl ${className}`}>
        {children}
        <Link to="/assistant" aria-label="Open Clippora Assistant" className="fixed bottom-24 right-5 z-40 grid h-12 w-12 place-items-center rounded-full bg-primary text-primary-foreground shadow-soft md:right-8" title="Clippora Assistant"><Bot className="h-5 w-5" /></Link>
        <BottomNav />
      </div>
    </div>
  );
}

export function BottomNav() {
  const { count } = useCart();
  const items = [
    { label: "Home", to: "/" as const, icon: Home, exact: true },
    { label: "Categories", to: "/categories" as const, icon: Grid2X2, exact: false },
    { label: "Scanner", to: "/scanner" as const, icon: ScanLine, exact: false },
    { label: "Cart", to: "/cart" as const, icon: ShoppingBag, exact: false },
    { label: "Profile", to: "/account" as const, icon: User, exact: false },
  ];
  return (
    <nav aria-label="Main navigation" className="fixed bottom-3 left-1/2 z-40 flex w-[calc(100%-1.5rem)] max-w-md -translate-x-1/2 justify-between rounded-[1.75rem] border border-card/70 bg-card/95 px-2 py-2 shadow-soft backdrop-blur">
      {items.map(({ label, to, icon: Icon, exact }) => (
        <Link
          key={label}
          to={to}
          activeOptions={{ exact }}
          activeProps={{ className: "bg-secondary text-primary", "aria-current": "page" }}
          inactiveProps={{ className: "text-muted-foreground" }}
          className="relative flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-2xl px-1 py-1.5 text-[10px] font-bold transition-colors"
        >
          <span className="relative">
            <Icon className="h-5 w-5" />
            {label === "Cart" && count > 0 && <span className="absolute -right-2 -top-2 grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[9px] text-primary-foreground">{count}</span>}
          </span>
          {label}
        </Link>
      ))}
    </nav>
  );
}

export function PageHeader({ title, eyebrow, action }: { title: string; eyebrow?: string; action?: ReactNode }) {
  return (
    <header className="flex items-center justify-between gap-4 px-5 pt-6 md:px-8">
      <div>
        {eyebrow && <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">{eyebrow}</p>}
        <h1 className="mt-0.5 font-display text-3xl font-bold text-foreground">{title}</h1>
      </div>
      {action}
    </header>
  );
}
