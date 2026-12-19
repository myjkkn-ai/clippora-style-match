import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, FileText, Heart, Package, Settings, ShieldCheck, UserRound, Wand2 } from "lucide-react";
import { ShopShell } from "@/components/shop-shell";

export const Route = createFileRoute("/account")({
  head: () => ({ meta: [
    { title: "Profile Sign In — Clippora" },
    { name: "description", content: "Choose secure customer sign in or owner admin login for Clippora." },
    { property: "og:title", content: "Profile Sign In — Clippora" },
    { property: "og:description", content: "Secure customer and owner access for Clippora." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: AccountAccessPage,
});

function AccountAccessPage() {
  const profileLinks = [
    { to: "/orders" as const, label: "My Orders", detail: "Purchases and order status", icon: Package },
    { to: "/wishlist" as const, label: "My Wishlist", detail: "Your saved favourites", icon: Heart },
    { to: "/bills" as const, label: "My Bills", detail: "Download order invoices", icon: FileText },
    { to: "/settings" as const, label: "Settings & Feedback", detail: "Preferences, password and feedback", icon: Settings },
    { to: "/style-match" as const, label: "AI Style Studio", detail: "Outfit matches and picks made for you", icon: Wand2 },
  ];

  return <ShopShell>
    <main className="px-5 pb-8 pt-7 md:px-8">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Your Clippora profile</p>
      <h1 className="mt-2 font-display text-3xl font-bold">Sign in to continue</h1>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">Choose the account area you need. Customer and owner access stay securely separate.</p>

      <section aria-label="Profile sign-in choices" className="mt-6 space-y-4">
        <Link to="/auth" search={{ redirect: "/profile" }} className="block rounded-3xl bg-card p-5 shadow-soft transition-transform active:scale-[0.99]">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-secondary text-primary"><UserRound className="h-6 w-6" /></span>
          <div className="mt-4 flex items-start justify-between gap-4"><div><h2 className="font-display text-xl font-bold">Customer Sign In</h2><p className="mt-1 text-sm leading-relaxed text-muted-foreground">Sign in or create your customer account to view your profile, orders, wishlist and bills.</p></div><ArrowRight className="mt-1 h-5 w-5 shrink-0 text-primary" /></div>
          <span className="mt-4 inline-flex rounded-full bg-primary px-4 py-2 text-xs font-bold text-primary-foreground">Customer Sign In</span>
        </Link>

        <Link to="/admin-login" className="block rounded-3xl border border-primary/15 bg-card p-5 shadow-soft transition-transform active:scale-[0.99]">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary text-primary-foreground"><ShieldCheck className="h-6 w-6" /></span>
          <div className="mt-4 flex items-start justify-between gap-4"><div><h2 className="font-display text-xl font-bold">Owner Admin Login</h2><p className="mt-1 text-sm leading-relaxed text-muted-foreground">For the authorised Clippora owner only. Your email and role are verified securely before the dashboard opens.</p></div><ArrowRight className="mt-1 h-5 w-5 shrink-0 text-primary" /></div>
          <span className="mt-4 inline-flex rounded-full bg-secondary px-4 py-2 text-xs font-bold text-primary">Owner Admin Login</span>
        </Link>
      </section>

      <p className="mt-5 text-center text-xs leading-relaxed text-muted-foreground">Customer accounts cannot access the Owner Admin Dashboard.</p>

      <section aria-label="Customer profile options" className="mt-7">
        <h2 className="font-display text-xl font-bold">Your account</h2>
        <p className="mt-1 text-sm text-muted-foreground">Sign in as a customer to open any of these account options.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {profileLinks.map(({ to, label, detail, icon: Icon }) => <Link key={to} to={to} className="flex items-center gap-3 rounded-3xl bg-card p-4 shadow-soft"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-secondary text-primary"><Icon className="h-5 w-5" /></span><div className="min-w-0"><h3 className="text-sm font-bold">{label}</h3><p className="text-xs text-muted-foreground">{detail}</p></div></Link>)}
        </div>
      </section>
    </main>
  </ShopShell>;
}