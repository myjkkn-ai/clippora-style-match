import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth/callback")({
  head: () => ({ meta: [{ title: "Finishing Sign In — Clippora" }, { name: "description", content: "Completing secure Clippora account sign in." }, { property: "og:title", content: "Clippora Sign In" }, { property: "og:description", content: "Completing your account sign in." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: AuthCallback,
});
function AuthCallback() {
  const navigate = useNavigate();
  const [message, setMessage] = useState("Finishing your secure sign in…");
  useEffect(() => {
    const destination = sessionStorage.getItem("clippora_auth_redirect") || "/";
    const safe = destination.startsWith("/") && !destination.startsWith("//") ? destination : "/";
    const timer = window.setTimeout(() => setMessage("Sign in could not be completed. Return to the sign-in page and try again."), 10000);
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (session && (event === "SIGNED_IN" || event === "INITIAL_SESSION")) { window.clearTimeout(timer); sessionStorage.removeItem("clippora_auth_redirect"); void navigate({ to: safe, replace: true }); }
    });
    void supabase.auth.getSession().then(({ data: current }) => { if (current.session) { window.clearTimeout(timer); sessionStorage.removeItem("clippora_auth_redirect"); void navigate({ to: safe, replace: true }); } });
    return () => { window.clearTimeout(timer); data.subscription.unsubscribe(); };
  }, [navigate]);
  return <main className="grid min-h-screen place-items-center bg-soft px-6 text-center"><div className="rounded-3xl bg-card p-8 shadow-soft"><h1 className="font-display text-2xl font-bold text-primary">Clippora</h1><p role="status" className="mt-3 text-sm text-muted-foreground">{message}</p></div></main>;
}
