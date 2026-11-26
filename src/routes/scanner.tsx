import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Camera, CameraOff, ImagePlus, Keyboard, Lightbulb, ScanLine, Square } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { PageHeader, ShopShell } from "@/components/shop-shell";
import { useProducts } from "@/lib/clips-store";
import { submitSuggestion } from "@/lib/clippora.functions";
import { supabase } from "@/integrations/supabase/client";

type BarcodeResult = { rawValue: string };
type DetectorInstance = { detect: (source: CanvasImageSource) => Promise<BarcodeResult[]> };
type DetectorConstructor = new (options?: { formats?: string[] }) => DetectorInstance;
const getDetector = () => (window as unknown as { BarcodeDetector?: DetectorConstructor }).BarcodeDetector;

export const Route = createFileRoute("/scanner")({
  head: () => ({ meta: [
    { title: "Product & QR Scanner — Clippora" },
    { name: "description", content: "Scan a Clippora product QR code with your camera, an image or a product code." },
    { property: "og:title", content: "Product & QR Scanner — Clippora" },
    { property: "og:description", content: "Open Clippora products by scanning or entering their product code." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: ScannerPage,
});

function ScannerPage() {
  const products = useProducts();
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<number | null>(null);
  const [scanning, setScanning] = useState(false);
  const [busy, setBusy] = useState(false);
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("Use your camera on a supported browser, upload a QR image, or type a product code.");
  const [suggestionCode, setSuggestionCode] = useState<string | null>(null);

  const stopCamera = useCallback(() => {
    if (timerRef.current !== null) window.clearInterval(timerRef.current);
    timerRef.current = null;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setScanning(false);
  }, []);
  useEffect(() => stopCamera, [stopCamera]);

  const openValue = useCallback(async (raw: string) => {
    const value = raw.trim();
    let candidate = value;
    try { candidate = new URL(value).pathname.split("/").filter(Boolean).at(-1) ?? value; } catch { /* Product codes are not URLs. */ }
    const product = products.find((p) => p.code.toLowerCase() === candidate.toLowerCase() || p.id.toLowerCase() === candidate.toLowerCase());
    if (product) { setSuggestionCode(null); stopCamera(); await navigate({ to: "/product/$id", params: { id: product.id } }); return true; }
    setSuggestionCode(value);
    setMessage(`Product Not Found. Code read: “${value}”. You can suggest this product to the owner.`);
    return false;
  }, [products, navigate, stopCamera]);

  const startCamera = async () => {
    const Detector = getDetector();
    if (!Detector) return setMessage("Live QR detection is not supported by this browser. Upload a QR image or enter the printed product code below.");
    if (!navigator.mediaDevices?.getUserMedia) return setMessage("Camera access is unavailable here. Upload a QR image or enter a product code below.");
    stopCamera(); setBusy(true); setMessage("Point your camera at a Clippora QR code.");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
      streamRef.current = stream;
      if (!videoRef.current) return;
      videoRef.current.srcObject = stream;
      await videoRef.current.play();
      setScanning(true);
      const detector = new Detector({ formats: ["qr_code"] });
      let detecting = false;
      timerRef.current = window.setInterval(async () => {
        if (detecting || !videoRef.current || videoRef.current.readyState < 2) return;
        detecting = true;
        try { const results = await detector.detect(videoRef.current); if (results[0]?.rawValue) await openValue(results[0].rawValue); } catch { setMessage("The code could not be read. Hold it steady or use the product-code option."); } finally { detecting = false; }
      }, 700);
    } catch { setMessage("Camera permission was not available. You can still upload a QR image or enter a product code."); stopCamera(); } finally { setBusy(false); }
  };

  const scanImage = async (file?: File) => {
    if (!file) return;
    const Detector = getDetector();
    if (!Detector || typeof createImageBitmap === "undefined") return setMessage("This browser cannot read QR images. Type the product code printed near the QR code instead.");
    setBusy(true);
    try {
      const bitmap = await createImageBitmap(file);
      const results = await new Detector({ formats: ["qr_code"] }).detect(bitmap);
      bitmap.close();
      if (results[0]?.rawValue) await openValue(results[0].rawValue); else setMessage("No QR code was found in that image. Try a clearer photo or type the product code.");
    } catch { setMessage("That image could not be scanned. Try another image or enter the product code."); } finally { setBusy(false); }
  };

  const submitCode = async (event: FormEvent) => {
    event.preventDefault();
    const value = code.trim();
    if (!value) return setMessage("Enter a product code, for example SCR-S1.");
    const exact = products.find((p) => p.code.toLowerCase() === value.toLowerCase() || p.id.toLowerCase() === value.toLowerCase());
    const matches = exact ? [exact] : products.filter((p) => p.name.toLowerCase().includes(value.toLowerCase()));
    if (matches[0]) { setSuggestionCode(null); await navigate({ to: "/product/$id", params: { id: matches[0].id } }); } else { setSuggestionCode(value); setMessage(`Product Not Found for “${value}”. You can suggest it to the owner below.`); }
  };

  return <ShopShell><PageHeader eyebrow="Find products faster" title="Scanner" />
    <section className="mx-5 mt-6 overflow-hidden rounded-3xl bg-card shadow-soft md:mx-8">
      <div className="relative grid aspect-[4/3] place-items-center overflow-hidden bg-foreground/5">
        <video ref={videoRef} muted playsInline className={`absolute h-full w-full object-cover ${scanning ? "block" : "hidden"}`} />
        {!scanning && <div className="px-8 text-center"><span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-secondary text-primary"><ScanLine className="h-10 w-10" /></span><p className="mt-4 text-sm font-bold">Scan a Clippora QR code</p></div>}
        {scanning && <div className="pointer-events-none absolute inset-10 rounded-3xl border-2 border-primary-foreground/80" />}
      </div>
      <div className="p-4"><p role="status" className="min-h-10 text-center text-xs leading-relaxed text-muted-foreground">{message}</p><div className="mt-3 grid grid-cols-2 gap-2">{scanning ? <button onClick={stopCamera} className="col-span-2 flex items-center justify-center gap-2 rounded-full bg-primary py-3 text-sm font-bold text-primary-foreground"><Square className="h-4 w-4" /> Stop camera</button> : <button disabled={busy} onClick={startCamera} className="flex items-center justify-center gap-2 rounded-full bg-primary py-3 text-sm font-bold text-primary-foreground disabled:opacity-60"><Camera className="h-4 w-4" /> Use camera</button>}<label className={`flex cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-primary py-2.5 text-sm font-bold text-primary ${scanning ? "col-span-2" : ""}`}><ImagePlus className="h-4 w-4" /> Upload QR<input type="file" accept="image/*" className="hidden" onChange={(e) => { void scanImage(e.target.files?.[0]); e.target.value = ""; }} /></label></div></div>
    </section>
    {suggestionCode !== null && <SuggestionForm code={suggestionCode} />}
    <section className="mx-5 mt-4 rounded-3xl bg-card p-5 shadow-soft md:mx-8"><div className="flex items-center gap-2"><Keyboard className="h-5 w-5 text-primary" /><h2 className="font-display text-lg font-bold">Enter product code</h2></div><form onSubmit={submitCode} className="mt-3 flex gap-2"><input value={code} onChange={(e) => setCode(e.target.value)} aria-label="Product code" placeholder="e.g. SCR-S1" className="min-w-0 flex-1 rounded-full bg-muted px-4 py-3 text-sm uppercase outline-none focus:ring-2 focus:ring-primary" /><button className="rounded-full bg-primary px-5 text-sm font-bold text-primary-foreground">Open</button></form><p className="mt-3 text-xs text-muted-foreground">Every product page shows its code. Try one:</p><div className="mt-2 flex flex-wrap gap-2">{["c1", "s1", "h1", "b1"].map((id) => { const product = products.find((p) => p.id === id); return product ? <button key={id} onClick={() => setCode(product.code)} className="rounded-full bg-secondary px-3 py-1.5 text-xs font-bold text-primary">{product.code}</button> : null; })}</div></section>
    <p className="mx-5 mt-4 flex items-start gap-2 text-xs leading-relaxed text-muted-foreground md:mx-8"><CameraOff className="mt-0.5 h-4 w-4 shrink-0" />Camera access and QR detection depend on your browser. The upload and product-code options remain available when live scanning is unsupported.</p>
  </ShopShell>;
}

function SuggestionForm({ code }: { code: string }) {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [details, setDetails] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (event: FormEvent) => {
    event.preventDefault(); setBusy(true); setMessage("");
    const { data } = await supabase.auth.getUser();
    if (!data.user) { await navigate({ to: "/auth", search: { redirect: "/scanner" } }); return; }
    try { await submitSuggestion({ data: { productCode: code, productName: name, details } }); setName(""); setDetails(""); setMessage("Suggestion sent. The owner can now see it in the Admin Dashboard."); }
    catch (error) { setMessage(error instanceof Error ? error.message : "Suggestion could not be sent."); }
    finally { setBusy(false); }
  };
  return <form onSubmit={submit} className="mx-5 mt-4 rounded-3xl bg-card p-5 shadow-soft md:mx-8"><div className="flex items-center gap-2"><Lightbulb className="h-5 w-5 text-primary" /><h2 className="font-display text-lg font-bold">Suggest this product</h2></div><p className="mt-1 text-xs text-muted-foreground">Unavailable item code: <span className="font-bold text-primary">{code}</span></p><label className="mt-3 block text-xs font-bold">Product name<input required value={name} onChange={(event) => setName(event.target.value)} placeholder="What accessory are you looking for?" className="mt-1 w-full rounded-2xl bg-muted px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary" /></label><label className="mt-3 block text-xs font-bold">Colour or details (optional)<textarea rows={2} value={details} onChange={(event) => setDetails(event.target.value)} className="mt-1 w-full rounded-2xl bg-muted px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary" /></label>{message && <p role="status" className="mt-3 rounded-2xl bg-secondary p-3 text-xs font-bold text-primary">{message}</p>}<button disabled={busy} className="mt-4 w-full rounded-full bg-primary py-3 text-sm font-bold text-primary-foreground disabled:opacity-60">{busy ? "Sending…" : "Send to owner"}</button></form>;
}
