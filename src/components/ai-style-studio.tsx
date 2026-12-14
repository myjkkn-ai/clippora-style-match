import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Camera, ImagePlus, ScanSearch, Wand2 } from "lucide-react";
import { useState } from "react";
import { analyseOutfit, getPersonalisedRecommendations, scanAccessoryImage } from "@/lib/ai.functions";
import { fileToDataUrl, useCart, useProducts, type Product } from "@/lib/clips-store";

type Result = { style: string; ids: string[] };

function ResultGrid({ result }: { result: Result | null }) {
  const products = useProducts(); const { add } = useCart();
  const selected = products.filter((product) => result?.ids.includes(product.id));
  if (!result) return null;
  return <section className="mt-5"><p className="rounded-2xl bg-secondary p-3 text-sm leading-relaxed text-primary">{result.style}</p>{selected.length > 0 ? <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">{selected.map((product) => <ResultCard key={product.id} product={product} onAdd={() => add(product.id)} />)}</div> : <div className="mt-4"><p className="text-sm text-muted-foreground">Product Not Found.</p><Link to="/scanner" className="mt-2 inline-flex rounded-full bg-secondary px-4 py-2 text-xs font-bold text-primary">Suggest this accessory</Link></div>}</section>;
}
function ResultCard({ product, onAdd }: { product: Product; onAdd: () => void }) { return <article className="overflow-hidden rounded-2xl bg-card shadow-soft"><Link to="/product/$id" params={{ id: product.id }}><img src={product.img} alt={product.name} className="aspect-square w-full object-cover" /></Link><div className="p-3"><Link to="/product/$id" params={{ id: product.id }} className="line-clamp-2 text-xs font-bold">{product.name}</Link><p className="mt-1 text-sm font-extrabold text-primary">₹{product.price}</p><button onClick={onAdd} className="mt-3 w-full rounded-full bg-primary py-2 text-xs font-bold text-primary-foreground">Add to cart</button></div></article>; }

export function AiStyleStudio() {
  const outfit = useServerFn(analyseOutfit); const scan = useServerFn(scanAccessoryImage); const personal = useServerFn(getPersonalisedRecommendations);
  const [outfitResult, setOutfitResult] = useState<Result | null>(null); const [scanResult, setScanResult] = useState<Result | null>(null); const [personalResult, setPersonalResult] = useState<Result | null>(null); const [message, setMessage] = useState(""); const [busy, setBusy] = useState<"outfit" | "scan" | "personal" | null>(null);
  const useImage = async (file: File | undefined, type: "outfit" | "scan") => {
    if (!file) return; setMessage(""); setBusy(type);
    try { const imageDataUrl = await fileToDataUrl(file); if (type === "outfit") { const result = await outfit({ data: { imageDataUrl } }); setOutfitResult({ style: result.style, ids: result.recommendations.map((item) => item.id) }); } else { const result = await scan({ data: { imageDataUrl } }); setScanResult({ style: result.details, ids: result.recommendations.map((item) => item.id) }); } }
    catch (error) { setMessage(error instanceof Error ? error.message : "The image could not be analysed. Please try another clear photo."); }
    finally { setBusy(null); }
  };
  const loadPersonal = async () => { setMessage(""); setBusy("personal"); try { const result = await personal(); setPersonalResult({ style: "Chosen from your favourites, browsing and shopping preferences.", ids: result.recommendations.map((item) => item.id) }); } catch (error) { setMessage(error instanceof Error ? error.message : "Recommendations could not be prepared."); } finally { setBusy(null); } };
  return <div className="space-y-5 px-5 py-6 md:px-8"><header><p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Personal styling</p><h1 className="mt-1 font-display text-3xl font-bold">AI Style Studio</h1><p className="mt-2 text-sm text-muted-foreground">Match an outfit, recognise an accessory, or find picks made for you.</p></header>{message && <p role="status" className="rounded-2xl bg-destructive/10 p-3 text-sm text-destructive">{message}</p>}
    <section className="rounded-3xl bg-card p-5 shadow-soft"><div className="flex items-center gap-2"><Wand2 className="h-5 w-5 text-primary" /><h2 className="font-display text-xl font-bold">Match my outfit</h2></div><p className="mt-1 text-sm text-muted-foreground">Upload a clear outfit photo for colour and style-based accessory matches.</p><label className="mt-4 flex cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-4 py-3 text-sm font-bold text-primary-foreground"><ImagePlus className="h-4 w-4" />{busy === "outfit" ? "Styling your look…" : "Upload outfit photo"}<input disabled={busy !== null} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(event) => { void useImage(event.target.files?.[0], "outfit"); event.target.value = ""; }} /></label><ResultGrid result={outfitResult} /></section>
    <section className="rounded-3xl bg-card p-5 shadow-soft"><div className="flex items-center gap-2"><ScanSearch className="h-5 w-5 text-primary" /><h2 className="font-display text-xl font-bold">Find an accessory</h2></div><p className="mt-1 text-sm text-muted-foreground">Upload a hair accessory image to check for a matching Clippora product.</p><label className="mt-4 flex cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-primary px-4 py-3 text-sm font-bold text-primary"><Camera className="h-4 w-4" />{busy === "scan" ? "Searching…" : "Upload accessory photo"}<input disabled={busy !== null} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(event) => { void useImage(event.target.files?.[0], "scan"); event.target.value = ""; }} /></label><ResultGrid result={scanResult} /></section>
    <section className="rounded-3xl bg-card p-5 shadow-soft"><h2 className="font-display text-xl font-bold">Picks for you</h2><p className="mt-1 text-sm text-muted-foreground">Based on your favourites, browsing, purchases and preferences.</p><button onClick={loadPersonal} disabled={busy !== null} className="mt-4 rounded-full bg-secondary px-5 py-3 text-sm font-bold text-primary">{busy === "personal" ? "Choosing accessories…" : "Get my recommendations"}</button><ResultGrid result={personalResult} /></section>
  </div>;
}