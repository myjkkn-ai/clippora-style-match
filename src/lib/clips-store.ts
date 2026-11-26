import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { getCloudWishlist, toggleCloudWishlist } from "@/lib/wishlist.functions";
import { getPublicCatalogProducts } from "@/lib/catalog.functions";
import a1 from "@/assets/clip-1.jpg.asset.json";
import a2 from "@/assets/clip-2.jpg.asset.json";
import a3 from "@/assets/clip-3.jpg.asset.json";
import a4 from "@/assets/clip-4.jpg.asset.json";
import a5 from "@/assets/clip-5.jpg.asset.json";
import s1 from "@/assets/scrunchie-blush-satin.jpg.asset.json";
import s2 from "@/assets/scrunchie-plum-satin.jpg.asset.json";
import s3 from "@/assets/scrunchie-midnight-satin.jpg.asset.json";
import h1 from "@/assets/headband-red-velvet.jpg.asset.json";
import h2 from "@/assets/headband-pearl-vine.jpg.asset.json";
import h3 from "@/assets/headband-powder-blue.jpg.asset.json";
import b1 from "@/assets/bow-rose-satin.jpg.asset.json";
import b2 from "@/assets/bow-ivory-satin.jpg.asset.json";
import b3 from "@/assets/bow-powder-blue.jpg.asset.json";

export type Category = "clips" | "scrunchies" | "headbands" | "bows";
export type ClipKind = "crochet" | "bow-claw" | "flower";
export type Product = {
  id: string;
  code: string;
  name: string;
  price: number;
  description: string;
  img: string;
  category: Category;
  kind?: ClipKind | undefined;
  colors: string[];
};
export type Clip = Product;

export const categoryLabels: Record<Category, string> = {
  clips: "Hair Clips",
  scrunchies: "Scrunchies",
  headbands: "Headbands",
  bows: "Bows",
};

export const defaultProducts: Product[] = [
  { id: "c1", code: "CLIP-C1", name: "Crochet Flower Snap Clips", price: 50, img: a1.url, category: "clips", kind: "crochet", colors: ["burgundy", "black"], description: "Handmade burgundy crochet flowers with a pearl centre on black snap clips. Set of 2." },
  { id: "c2", code: "CLIP-C2", name: "Mocha Plumeria Flower Clip", price: 15, img: a2.url, category: "clips", kind: "flower", colors: ["mocha", "brown"], description: "Matte mocha flower clip that holds hair securely with a comfortable grip." },
  { id: "c3", code: "CLIP-C3", name: "Bow Claw Clip Duo", price: 60, img: a3.url, category: "clips", kind: "bow-claw", colors: ["beige", "taupe"], description: "Two matte bow-shaped claw clips in beige and taupe. Elegant for buns and half-up styles." },
  { id: "c4", code: "CLIP-C4", name: "Blush Daisy Flower Clip", price: 15, img: a4.url, category: "clips", kind: "flower", colors: ["pink", "blush"], description: "Playful matte pink daisy clip with a strong spring grip." },
  { id: "c5", code: "CLIP-C5", name: "Glossy Pink Bow Claw Clip", price: 60, img: a5.url, category: "clips", kind: "bow-claw", colors: ["pink"], description: "Glossy pink ribbon-bow claw clip — a sweet statement for every outfit." },
  { id: "s1", code: "SCR-S1", name: "Blush Satin Scrunchie", price: 15, img: s1.url, category: "scrunchies", colors: ["pink", "blush"], description: "A soft blush satin scrunchie with a gentle hold and a glossy boutique finish." },
  { id: "s2", code: "SCR-S2", name: "Plum Satin Scrunchie", price: 15, img: s2.url, category: "scrunchies", colors: ["purple", "plum"], description: "Rich plum satin gathered into a comfortable, statement-making scrunchie." },
  { id: "s3", code: "SCR-S3", name: "Midnight Satin Scrunchie", price: 15, img: s3.url, category: "scrunchies", colors: ["black"], description: "Classic black satin scrunchie for polished ponytails, buns and everyday styling." },
  { id: "h1", code: "HEAD-H1", name: "Red Velvet Padded Headband", price: 20, img: h1.url, category: "headbands", colors: ["red", "burgundy"], description: "A plush red velvet padded headband with a smooth black inner band." },
  { id: "h2", code: "HEAD-H2", name: "Pearl Vine Headband", price: 20, img: h2.url, category: "headbands", colors: ["gold", "white"], description: "Delicate gold-tone vines with tiny pearls for weddings and special occasions." },
  { id: "h3", code: "HEAD-H3", name: "Powder Blue Satin Headband", price: 20, img: h3.url, category: "headbands", colors: ["blue", "lavender"], description: "A softly padded powder-blue satin headband with a comfortable inner lining." },
  { id: "b1", code: "BOW-B1", name: "Rose Satin Hair Bow", price: 20, img: b1.url, category: "bows", colors: ["pink", "rose"], description: "A romantic rose satin bow with long flowing tails and an easy hair fastening." },
  { id: "b2", code: "BOW-B2", name: "Ivory Satin Hair Bow", price: 20, img: b2.url, category: "bows", colors: ["white", "ivory"], description: "An elegant ivory satin bow with dramatic tails for soft, timeless hairstyles." },
  { id: "b3", code: "BOW-B3", name: "Powder Blue Satin Hair Bow", price: 20, img: b3.url, category: "bows", colors: ["blue", "lavender"], description: "A powder-blue satin statement bow with long tails, shown styled in a half-up hairdo." },
];

export const defaultClips = defaultProducts.filter((p) => p.category === "clips");
const PRODUCT_KEY = "clippora_products_v2";
const LEGACY_PRODUCT_KEY = "clippora_clips_v1";
const CART_KEY = "clippora_cart_v2";
const ORDER_KEY = "clippora_orders_v1";
const PROFILE_KEY = "clippora_profile_v1";
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((listener) => listener());

function parse<T>(value: string | null, fallback: T): T {
  if (!value) return fallback;
  try { return JSON.parse(value) as T; } catch { return fallback; }
}

export function getFixedPrice(category: Category, kind: ClipKind = "flower"): number {
  if (category === "scrunchies") return 15;
  if (category === "headbands" || category === "bows") return 20;
  if (kind === "crochet") return 50;
  if (kind === "bow-claw") return 60;
  return 15;
}

function normalizeProduct(input: Partial<Product>): Product {
  const base = defaultProducts.find((p) => p.id === input.id);
  const category = input.category && input.category in categoryLabels ? input.category : base?.category ?? "clips";
  const kind = input.kind ?? base?.kind ?? (category === "clips" ? "flower" : undefined);
  const id = input.id ?? `p${Date.now()}`;
  const prefix = category === "clips" ? "CLIP" : category === "scrunchies" ? "SCR" : category === "headbands" ? "HEAD" : "BOW";
  return {
    id,
    code: base?.code ?? input.code ?? `${prefix}-${id.toUpperCase()}`,
    name: input.name ?? base?.name ?? "Untitled accessory",
    price: base?.price ?? getFixedPrice(category, kind),
    description: input.description ?? base?.description ?? "",
    img: input.img ?? base?.img ?? "",
    category,
    ...(kind ? { kind } : {}),
    colors: input.colors ?? base?.colors ?? [],
  };
}

export function readProducts(): Product[] {
  if (typeof localStorage === "undefined") return defaultProducts;
  const current = localStorage.getItem(PRODUCT_KEY);
  if (current !== null) {
    const saved = parse<Partial<Product>[]>(current, []);
    return Array.isArray(saved) ? saved.map(normalizeProduct) : defaultProducts;
  }
  const legacy = parse<Partial<Product>[]>(localStorage.getItem(LEGACY_PRODUCT_KEY), []);
  if (!Array.isArray(legacy) || legacy.length === 0) return defaultProducts;
  const standard = defaultProducts.map((product) => {
    const override = legacy.find((item) => item.id === product.id);
    return override ? normalizeProduct({ ...product, ...override, price: product.price }) : product;
  });
  const custom = legacy.filter((item) => item.id && !defaultProducts.some((product) => product.id === item.id)).map(normalizeProduct);
  return [...standard, ...custom];
}

export function saveProducts(products: Product[]) {
  try {
    localStorage.setItem(PRODUCT_KEY, JSON.stringify(products.map((p) => normalizeProduct(p))));
    emit();
  } catch { alert("Storage is full — try a smaller photo."); }
}

export function useProducts() {
  const [products, setProducts] = useState<Product[]>(defaultProducts);
  useEffect(() => {
    const update = () => setProducts(readProducts());
    update(); listeners.add(update);
    let active = true;
    void getPublicCatalogProducts().then((records) => {
      if (!active || records.length === 0) return;
      const live = records.map((record) => normalizeProduct({
        id: record.id,
        code: record.code,
        name: record.name,
        description: record.description,
        img: record.imageUrl,
        category: record.category,
        ...(record.kind ? { kind: record.kind } : {}),
        colors: record.colors,
        price: record.price,
      }));
      const inactive = new Set(records.filter((record) => !record.isActive).map((record) => record.id));
      const overridden = new Set(live.map((product) => product.id));
      setProducts([...defaultProducts.filter((product) => !overridden.has(product.id) && !inactive.has(product.id)), ...live.filter((product) => !inactive.has(product.id))]);
    }).catch(() => { /* Offline visitors keep the boutique catalogue available. */ });
    return () => { listeners.delete(update); };
  }, []);
  return products;
}
export const useClips = () => useProducts().filter((p) => p.category === "clips");
export const saveClips = (clips: Product[]) => saveProducts([...readProducts().filter((p) => p.category !== "clips"), ...clips]);

export function useWishlist(initialWish: string[] = []) {
  const [wish, setWish] = useState<string[]>(initialWish);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let active = true;
    const update = () => setWish(parse<string[]>(localStorage.getItem("clippora_wish"), []));
    update(); listeners.add(update);
    void supabase.auth.getSession().then(async ({ data }) => {
      if (!data.session) { if (active) setReady(true); return; }
      try {
        const ids = await getCloudWishlist();
        localStorage.setItem("clippora_wish", JSON.stringify(ids));
        if (active) { setWish(ids); setReady(true); }
      } catch { if (active) setReady(true); }
    });
    return () => { active = false; listeners.delete(update); };
  }, []);
  const toggle = (id: string) => {
    const current = parse<string[]>(localStorage.getItem("clippora_wish"), []);
    const next = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];
    localStorage.setItem("clippora_wish", JSON.stringify(next)); setWish(next); emit();
    void supabase.auth.getSession().then(({ data }) => {
      if (!data.session) return;
      return toggleCloudWishlist({ data: { productId: id } }).catch(() => toast.error("Wishlist could not be synced. Please try again."));
    });
  };
  return { wish, toggle, ready };
}

export type CartQuantities = Record<string, number>;
export function readCart(): CartQuantities {
  if (typeof localStorage === "undefined") return {};
  const current = parse<CartQuantities | string[]>(localStorage.getItem(CART_KEY), {});
  if (current && !Array.isArray(current) && typeof current === "object") return current;
  const legacy = parse<string[]>(localStorage.getItem("clippora_cart"), []);
  return legacy.reduce<CartQuantities>((cart, id) => ({ ...cart, [id]: (cart[id] ?? 0) + 1 }), {});
}

export function cartTotal(cart: CartQuantities, products: Product[]): number {
  return Object.entries(cart).reduce((total, [id, quantity]) => {
    const product = products.find((p) => p.id === id);
    return total + (product ? product.price * Math.max(0, quantity) : 0);
  }, 0);
}

export function useCart() {
  const [quantities, setQuantities] = useState<CartQuantities>({});
  useEffect(() => {
    const update = () => setQuantities(readCart());
    update(); listeners.add(update);
    return () => { listeners.delete(update); };
  }, []);
  const write = (next: CartQuantities) => { localStorage.setItem(CART_KEY, JSON.stringify(next)); emit(); };
  const add = (id: string, quantity = 1) => { const cart = readCart(); write({ ...cart, [id]: (cart[id] ?? 0) + quantity }); };
  const setQuantity = (id: string, quantity: number) => {
    const cart = { ...readCart() };
    if (quantity <= 0) delete cart[id]; else cart[id] = quantity;
    write(cart);
  };
  const remove = (id: string) => setQuantity(id, 0);
  const clear = () => write({});
  const count = Object.values(quantities).reduce((sum, quantity) => sum + quantity, 0);
  return { quantities, count, add, setQuantity, remove, clear };
}

export type CustomerDetails = { name: string; phone: string; address: string };
export type Order = {
  id: string;
  date: string;
  status: "Order placed";
  customer: CustomerDetails;
  items: { productId: string; name: string; price: number; img: string; quantity: number }[];
  total: number;
};

export function readOrders(): Order[] {
  if (typeof localStorage === "undefined") return [];
  return parse<Order[]>(localStorage.getItem(ORDER_KEY), []);
}
export function useOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  useEffect(() => {
    const update = () => setOrders(readOrders());
    update(); listeners.add(update);
    return () => { listeners.delete(update); };
  }, []);
  return orders;
}

export function placeOrder(customer: CustomerDetails): Order | null {
  const cart = readCart();
  const products = readProducts();
  const items = Object.entries(cart).flatMap(([productId, quantity]) => {
    const product = products.find((p) => p.id === productId);
    return product && quantity > 0 ? [{ productId, name: product.name, price: product.price, img: product.img, quantity }] : [];
  });
  if (items.length === 0) return null;
  const order: Order = {
    id: `CLP-${Date.now().toString(36).toUpperCase()}`,
    date: new Date().toISOString(),
    status: "Order placed",
    customer,
    items,
    total: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
  };
  localStorage.setItem(ORDER_KEY, JSON.stringify([order, ...readOrders()]));
  localStorage.setItem(CART_KEY, "{}");
  emit();
  return order;
}

export function useProfile() {
  const empty: CustomerDetails = { name: "", phone: "", address: "" };
  const [profile, setProfile] = useState<CustomerDetails>(empty);
  useEffect(() => {
    const update = () => setProfile(parse<CustomerDetails>(localStorage.getItem(PROFILE_KEY), empty));
    update(); listeners.add(update);
    return () => { listeners.delete(update); };
  }, []);
  const saveProfile = (details: CustomerDetails) => { localStorage.setItem(PROFILE_KEY, JSON.stringify(details)); emit(); };
  return { profile, saveProfile };
}

export function fileToDataUrl(file: File, max = 800): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = img.width * scale; canvas.height = img.height * scale;
      canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.82));
    };
    img.onerror = (error) => { URL.revokeObjectURL(url); reject(error); };
    img.src = url;
  });
}
