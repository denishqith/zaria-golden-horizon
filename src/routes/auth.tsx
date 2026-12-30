import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { orderSelectionSearchSchema } from "@/lib/order-selection";
import { Eye, EyeOff } from "lucide-react";
import { authDestination } from "@/lib/auth-destination";

export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>): { topup?: boolean | undefined; mode?: "signup" | undefined; redirect?: "new-order" | undefined; serviceId?: string | undefined; quantity?: number | undefined } => ({
    topup: s["topup"] === true || s["topup"] === "true" ? true : undefined,
    mode: s["mode"] === "signup" ? "signup" as const : undefined,
    redirect: s["redirect"] === "new-order" ? "new-order" as const : undefined,
    ...orderSelectionSearchSchema.parse(s),
  }),
  head: ({ match }) => ({
    meta: [
      { title: match.search.mode === "signup" ? "Create account — Zaria" : "Sign in — Zaria" },
      { name: "description", content: "Sign in or create your Zaria account to order followers, likes and views." },
      { property: "og:title", content: match.search.mode === "signup" ? "Create account — Zaria" : "Sign in — Zaria" },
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
  const { mode, redirect, serviceId, quantity, topup } = search;
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [forgot, setForgot] = useState(false);
  const [fails, setFails] = useState(0);
  const [cooldown, setCooldown] = useState(0);
  useEffect(()=>{ if(cooldown<=0) return; const t=setInterval(()=>setCooldown(c=>Math.max(0,c-1)),1000); return ()=>clearInterval(t); },[cooldown]);
  const noteFail=()=>{ const n=fails+1; setFails(n); if(n>=3) setCooldown(30); };

  useEffect(() => {
    const destination = authDestination({ redirect, serviceId, quantity, topup });
    supabase.auth.getUser().then(({ data }) => data.user && navigate(destination));
    const { data } = supabase.auth.onAuthStateChange((e, s) => {
      if (e === "SIGNED_IN" && s) navigate(destination);
    });
    return () => data.subscription.unsubscribe();
  }, [navigate, redirect, serviceId, quantity, topup]);

  async function signIn(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = emailSchema.safeParse(f.get("email"));
    if (!email.success) { toast.error(email.error.issues[0]?.message); return; }
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.data, password: String(f.get("password")) });
    setBusy(false);
    if (error) { noteFail(); toast.error(error.message); }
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
    if (String(f.get("confirm")) !== pw.data) { toast.error("Passwords do not match"); return; }
    setBusy(true);
    const { data, error } = await supabase.auth.signUp({
      email: email.data,
      password: pw.data,
      options: { emailRedirectTo: window.location.origin, data: { full_name: name.slice(0, 100) } },
    });
    setBusy(false);
    if (error) { noteFail(); toast.error(error.message); return; }
    if (!data.session) toast.success("Check your email to confirm your account.");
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
          <h2 className="text-4xl">{mode === "signup" ? "Create account" : "Sign in"}</h2>
          <p className="mt-2 text-sm text-muted-foreground">Sign in or create an account to continue.</p>

          {topup && <p role="status" className="glass mt-4 rounded-xl p-4 text-sm">An account is needed to top up. Minimum top-up: 1,000 Ks. Payments: KBZPay / WavePay. Sign in or create an account to see payment details.</p>}
          {cooldown>0 && <p role="alert" className="mt-4 text-sm text-destructive">Too many attempts. Please wait {cooldown} seconds and try again.</p>}
          <Tabs className="mt-8" value={mode === "signup" ? "signup" : "signin"} onValueChange={(value) => navigate({ to: "/auth", search: { ...search, mode: value === "signup" ? "signup" : undefined }, replace: true })}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="signin">Sign in</TabsTrigger>
              <TabsTrigger value="signup">Create account</TabsTrigger>
            </TabsList>
            <TabsContent value="signin">
              <form onSubmit={signIn} className="mt-4 space-y-4">
                <Field label="Email" name="email" type="email" />
                <Field label="Password" name="password" type="password" />
                <Button className="w-full" disabled={busy||cooldown>0}>{cooldown>0?`Wait ${cooldown}s`:busy?"Signing in…":"Sign in"}</Button>
                <button type="button" onClick={() => setForgot(true)} className="w-full text-center text-xs text-muted-foreground underline-offset-4 hover:underline">
                  Forgot password?
                </button>
              </form>
            </TabsContent>
            <TabsContent value="signup">
              <form onSubmit={signUp} className="mt-4 space-y-4">
                <p id="password-rules" className="text-sm text-muted-foreground">Password: use 8–72 characters.</p>
                <Field label="Full name" name="name" />
                <Field label="Email" name="email" type="email" />
                <Field label="Password" name="password" type="password" autoComplete="new-password" />
                <Field label="Confirm password" name="confirm" type="password" autoComplete="new-password" />
                <p className="text-xs text-muted-foreground">Before creating an account, read our <Link to="/terms" className="text-primary underline">Terms</Link> and <Link to="/privacy" className="text-primary underline">Privacy policy</Link>.</p>
                <Button className="w-full" disabled={busy||cooldown>0}>{cooldown>0?`Wait ${cooldown}s`:busy?"Creating…":"Create account"}</Button>
              </form>
            </TabsContent>
          </Tabs>
        </div>
      </section>
      <ForgotDialog open={forgot} onOpenChange={setForgot} />
    </main>
  );
}

function Field({ label, name, type = "text", autoComplete }: { label: string; name: string; type?: string; autoComplete?: string }) {
  const [show, setShow] = useState(false);
  const isPassword = type === "password";
  return (
    <div className="space-y-1.5">
      <Label htmlFor={name}>{label}</Label>
      <div className="relative">
        <Input
          id={name}
          name={name}
          type={isPassword && show ? "text" : type}
          required
          autoComplete={autoComplete ?? (isPassword ? "current-password" : name)}
          className={isPassword ? "pr-11" : undefined}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShow(!show)}
            aria-label={show ? "Hide password" : "Show password"}
            aria-pressed={show}
            className="absolute right-1 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground"
          >
            {show ? <EyeOff className="size-4.5" /> : <Eye className="size-4.5" />}
          </button>
        )}
      </div>
    </div>
  );
}

function ForgotDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const [email, setEmail] = useState("");
  async function send() {
    const r = emailSchema.safeParse(email);
    if (!r.success) { toast.error(r.error.issues[0]?.message); return; }
    const { error } = await supabase.auth.resetPasswordForEmail(r.data, { redirectTo: `${window.location.origin}/reset-password` });
    if (error) { noteFail(); toast.error(error.message); return; }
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

