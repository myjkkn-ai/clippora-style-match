import { useEffect, useState } from "react";
import a1 from "@/assets/clip-1.jpg.asset.json";
import a2 from "@/assets/clip-2.jpg.asset.json";
import a3 from "@/assets/clip-3.jpg.asset.json";
import a4 from "@/assets/clip-4.jpg.asset.json";
import a5 from "@/assets/clip-5.jpg.asset.json";

export type Clip = { id: string; name: string; price: number; description: string; img: string };

export const defaultClips: Clip[] = [
  { id: "c1", name: "Crochet Flower Snap Clips", price: 249, img: a1.url, description: "Handmade burgundy crochet flowers with a pearl centre on black snap clips. Set of 2." },
  { id: "c2", name: "Mocha Plumeria Claw Clip", price: 299, img: a2.url, description: "Matte mocha flower claw clip that holds thick hair securely all day." },
  { id: "c3", name: "Bow Claw Clip Duo", price: 449, img: a3.url, description: "Two matte bow-shaped claw clips in beige and taupe. Elegant for buns and half-up styles." },
  { id: "c4", name: "Blush Daisy Claw Clip", price: 249, img: a4.url, description: "Playful matte pink daisy claw clip with a strong spring grip." },
  { id: "c5", name: "Glossy Pink Bow Clip", price: 349, img: a5.url, description: "Glossy pink ribbon-bow claw clip — a sweet statement for every outfit." },
];

const KEY = "clippora_clips_v1";
const listeners = new Set<() => void>();
function read(): Clip[] {
  try { const s = localStorage.getItem(KEY); return s ? JSON.parse(s) : defaultClips; } catch { return defaultClips; }
}
export function saveClips(c: Clip[]) {
  try { localStorage.setItem(KEY, JSON.stringify(c)); } catch { alert("Storage is full — try a smaller photo."); return; }
  listeners.forEach((l) => l());
}
export function useClips() {
  const [clips, set] = useState<Clip[]>(defaultClips);
  useEffect(() => { const l = () => set(read()); l(); listeners.add(l); return () => { listeners.delete(l); }; }, []);
  return clips;
}

// Simple shared wishlist/cart (local to device)
function useList(key: string) {
  const [v, set] = useState<string[]>([]);
  useEffect(() => { const l = () => { try { set(JSON.parse(localStorage.getItem(key) || "[]")); } catch { set([]); } }; l(); listeners.add(l); return () => { listeners.delete(l); }; }, [key]);
  const write = (n: string[]) => { localStorage.setItem(key, JSON.stringify(n)); listeners.forEach((l) => l()); };
  return [v, write] as const;
}
export function useWishlist() {
  const [w, write] = useList("clippora_wish");
  return { wish: w, toggle: (id: string) => write(w.includes(id) ? w.filter((x) => x !== id) : [...w, id]) };
}
export function useCart() {
  const [c, write] = useList("clippora_cart");
  return { cart: c, add: (id: string) => write([...c, id]) };
}

export function fileToDataUrl(file: File, max = 800): Promise<string> {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => {
      const s = Math.min(1, max / Math.max(img.width, img.height));
      const cv = document.createElement("canvas");
      cv.width = img.width * s; cv.height = img.height * s;
      cv.getContext("2d")!.drawImage(img, 0, 0, cv.width, cv.height);
      res(cv.toDataURL("image/jpeg", 0.82));
    };
    img.onerror = rej;
    img.src = URL.createObjectURL(file);
  });
}
