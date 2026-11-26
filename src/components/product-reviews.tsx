import { Link } from "@tanstack/react-router";
import { Star } from "lucide-react";
import { useState, type FormEvent } from "react";
import { getProductReviews, submitReview, type Review } from "@/lib/clippora.functions";
import { supabase } from "@/integrations/supabase/client";

export function ProductReviews({ productId, initialReviews }: { productId: string; initialReviews: Review[] }) {
  const [reviews, setReviews] = useState(initialReviews);
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");
  const [message, setMessage] = useState("");
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const average = reviews.length ? (reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1) : "New";
  const openForm = async () => { const { data } = await supabase.auth.getUser(); setSignedIn(Boolean(data.user)); if (!data.user) setMessage("Sign in to review a product you purchased."); };
  const submit = async (event: FormEvent) => {
    event.preventDefault(); setBusy(true); setMessage("");
    try { await submitReview({ data: { productId, rating, review: text } }); const updated = await getProductReviews({ data: { productId } }); setReviews(updated); setText(""); setMessage("Your review is now published."); }
    catch (error) { setMessage(error instanceof Error ? error.message : "Review could not be submitted."); }
    finally { setBusy(false); }
  };
  return <section className="mx-5 mt-7 rounded-3xl bg-card p-5 shadow-soft md:mx-8" aria-labelledby="reviews-title">
    <div className="flex items-center justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-wider text-primary">Customer experiences</p><h2 id="reviews-title" className="mt-1 font-display text-2xl font-bold">Ratings & Reviews</h2></div><div className="text-right"><p className="font-display text-2xl font-bold text-primary">{average}</p><p className="text-[10px] text-muted-foreground">{reviews.length} {reviews.length === 1 ? "review" : "reviews"}</p></div></div>
    <div className="mt-4 space-y-3">{reviews.map((review) => <article key={review.id} className="rounded-2xl bg-muted p-3"><div className="flex justify-between gap-3"><div><p className="text-xs font-bold">{review.customerName}</p><p className="text-[10px] text-muted-foreground">{new Date(review.createdAt).toLocaleDateString("en-IN")}</p></div><span className="flex" aria-label={`${review.rating} out of 5 stars`}>{[1, 2, 3, 4, 5].map((star) => <Star key={star} className={`h-3.5 w-3.5 ${star <= review.rating ? "fill-primary text-primary" : "text-border"}`} />)}</span></div><p className="mt-2 text-xs leading-relaxed text-muted-foreground">{review.review}</p></article>)}{!reviews.length && <p className="rounded-2xl bg-muted p-4 text-center text-xs text-muted-foreground">No reviews yet. Purchased customers can share the first one.</p>}</div>
    {signedIn === null && <button onClick={openForm} className="mt-4 w-full rounded-full border-2 border-primary py-3 text-sm font-bold text-primary">Write a review</button>}
    {signedIn === false && <div className="mt-4 text-center"><p className="text-xs text-muted-foreground">Reviews are for customers who purchased this product.</p><Link to="/auth" search={{ redirect: `/product/${productId}` }} className="mt-3 inline-block rounded-full bg-primary px-5 py-2.5 text-xs font-bold text-primary-foreground">Sign in to review</Link></div>}
    {signedIn === true && <form onSubmit={submit} className="mt-4 rounded-2xl bg-muted p-4"><p className="text-xs font-bold">Your rating</p><div className="mt-2 flex gap-1">{[1, 2, 3, 4, 5].map((star) => <button type="button" key={star} onClick={() => setRating(star)} aria-label={`Rate ${star} star${star > 1 ? "s" : ""}`}><Star className={`h-7 w-7 ${star <= rating ? "fill-primary text-primary" : "text-border"}`} /></button>)}</div><label className="mt-3 block text-xs font-bold">Your review<textarea required minLength={3} rows={3} value={text} onChange={(event) => setText(event.target.value)} className="mt-1 w-full rounded-2xl bg-card px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary" placeholder="Tell others about the quality and style…" /></label><button disabled={busy} className="mt-3 w-full rounded-full bg-primary py-3 text-sm font-bold text-primary-foreground disabled:opacity-60">{busy ? "Publishing…" : "Publish review"}</button></form>}
    {message && <p role="status" className="mt-3 rounded-2xl bg-secondary p-3 text-xs font-bold text-primary">{message}</p>}
  </section>;
}
