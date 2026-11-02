import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { orderSelectionSearchSchema } from "@/lib/order-selection";
import { authDestination } from "@/lib/auth-destination";

export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>): { mode?: "signup" | undefined; redirect?: "new-order" | undefined; serviceId?: string | undefined; quantity?: number | undefined } => ({
    mode: s["mode"] === "signup" ? "signup" as const : undefined,
    redirect: s["redirect"] === "new-order" ? "new-order" as const : undefined,
    ...orderSelectionSearchSchema.parse(s),
  }),
  head: () => ({
    meta: [
      { title: "Sign in — Zaria" },
      { name: "description", content: "Sign in or create your Zaria account to order followers, likes and views." },
      { property: "og:title", content: "Sign in — Zaria" },
      { property: "og:description", content: "Access your Zaria wallet and orders." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

const emailSchema = z.string().trim().email("Enter a valid email").max(255);
const pwSchema = z.string().min(8, "Password must be at least 8 characters").max(72);

function AuthPage() {
  const search = Route.useSearch();
  const { mode, redirect, serviceId, quantity } = search;
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [forgot, setForgot] = useState(false);

  useEffect(() => {
    const destination = authDestination({ redirect, serviceId, quantity });
    supabase.auth.getUser().then(({ data }) => data.user && navigate(destination));
    const { data } = supabase.auth.onAuthStateChange((e, s) => {
      if (e === "SIGNED_IN" && s) navigate(destination);
    });
    return () => data.subscription.unsubscribe();
  }, [navigate, redirect, serviceId, quantity]);

  async function signIn(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = emailSchema.safeParse(f.get("email"));
    if (!email.success) { toast.error(email.error.issues[0]?.message); return; }
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.data, password: String(f.get("password")) });
    setBusy(false);
    if (error) toast.error(error.message);
  }

  async function signUp(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get("name") ?? "").trim();
    const email = emailSchema.safeParse(f.get("email"));
    const pw = pwSchema.safeParse(f.get("password"));
    if (!name) { toast.error("Please enter your name"); return; }
    if (!email.success) { toast.error(email.error.issues[0]?.message); return; }
    if (!pw.success) { toast.error(pw.error.issues[0]?.message); return; }
    setBusy(true);
    const { data, error } = await supabase.auth.signUp({
      email: email.data,
      password: pw.data,
      options: { emailRedirectTo: window.location.origin, data: { full_name: name.slice(0, 100) } },
    });
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    if (!data.session) toast.success("Check your email to confirm your account.");
  }

  async function google() {
    const returnUrl = new URL("/auth", window.location.origin);
    if (redirect) returnUrl.searchParams.set("redirect", redirect);
    if (serviceId) returnUrl.searchParams.set("serviceId", serviceId);
    if (quantity) returnUrl.searchParams.set("quantity", String(quantity));
    const r = await lovable.auth.signInWithOAuth("google", { redirect_uri: returnUrl.href });
    if (r.error) toast.error(r.error.message ?? "Google sign-in failed");
  }

  return (
    <main className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl md:grid-cols-2">
      <section className="hidden flex-col justify-between border-r border-border p-12 md:flex">
        <p className="eyebrow">Zaria Journal</p>
        <div>
          <h1 className="text-5xl leading-tight">“Every audience starts with a single, patient step.”</h1>
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-muted-foreground">
            Join creators across Yangon, Mandalay and beyond who use Zaria to grow with clarity — transparent prices, local payments, no noise.
          </p>
        </div>
        <p className="text-xs text-muted-foreground">KBZPay · WavePay · Kyat pricing</p>
      </section>

      <section className="flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-sm">
          <h2 className="text-4xl">Welcome</h2>
          <p className="mt-2 text-sm text-muted-foreground">Sign in or create an account to continue.</p>

          <Button variant="outline" className="mt-8 w-full" onClick={google}>
            <GoogleMark /> Continue with Google
          </Button>
          <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
            <span className="h-px flex-1 bg-border" />or<span className="h-px flex-1 bg-border" />
          </div>

          <Tabs defaultValue={mode === "signup" ? "signup" : "signin"}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="signin">Sign in</TabsTrigger>
              <TabsTrigger value="signup">Create account</TabsTrigger>
            </TabsList>
            <TabsContent value="signin">
              <form onSubmit={signIn} className="mt-4 space-y-4">
                <Field label="Email" name="email" type="email" />
                <Field label="Password" name="password" type="password" />
                <Button className="w-full" disabled={busy}>Sign in</Button>
                <button type="button" onClick={() => setForgot(true)} className="w-full text-center text-xs text-muted-foreground underline-offset-4 hover:underline">
                  Forgot password?
                </button>
              </form>
            </TabsContent>
            <TabsContent value="signup">
              <form onSubmit={signUp} className="mt-4 space-y-4">
                <Field label="Full name" name="name" />
                <Field label="Email" name="email" type="email" />
                <Field label="Password" name="password" type="password" />
                <Button className="w-full" disabled={busy}>Create account</Button>
              </form>
            </TabsContent>
          </Tabs>
        </div>
      </section>
      <ForgotDialog open={forgot} onOpenChange={setForgot} />
    </main>
  );
}

function Field({ label, name, type = "text" }: { label: string; name: string; type?: string }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} name={name} type={type} required autoComplete={type === "password" ? "current-password" : name} />
    </div>
  );
}

function ForgotDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const [email, setEmail] = useState("");
  async function send() {
    const r = emailSchema.safeParse(email);
    if (!r.success) { toast.error(r.error.issues[0]?.message); return; }
    const { error } = await supabase.auth.resetPasswordForEmail(r.data, { redirectTo: `${window.location.origin}/reset-password` });
    if (error) { toast.error(error.message); return; }
    toast.success("Reset link sent. Check your inbox.");
    onOpenChange(false);
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader><DialogTitle className="font-serif text-2xl font-normal">Reset your password</DialogTitle></DialogHeader>
        <Input type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Button onClick={send}>Send reset link</Button>
      </DialogContent>
    </Dialog>
  );
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden>
      <path fill="#4285F4" d="M22.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h5.9a5 5 0 0 1-2.2 3.3v2.7h3.5c2-1.9 3.3-4.7 3.3-8.1z" />
      <path fill="#34A853" d="M12 23c3 0 5.5-1 7.2-2.7l-3.5-2.7c-1 .7-2.2 1-3.7 1-2.8 0-5.2-1.9-6.1-4.5H2.3v2.8A11 11 0 0 0 12 23z" />
      <path fill="#FBBC05" d="M5.9 14.1a6.6 6.6 0 0 1 0-4.2V7.1H2.3a11 11 0 0 0 0 9.8l3.6-2.8z" />
      <path fill="#EA4335" d="M12 5.4c1.6 0 3 .6 4.1 1.6l3.1-3.1A11 11 0 0 0 2.3 7.1l3.6 2.8C6.8 7.3 9.2 5.4 12 5.4z" />
    </svg>
  );
}
