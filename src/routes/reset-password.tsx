import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Set a new password — Zaria" },
      { name: "description", content: "Choose a new password for your Zaria account." },
      { property: "og:title", content: "Set a new password — Zaria" },
      { property: "og:description", content: "Choose a new password for your Zaria account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResetPage,
});

function ResetPage() {
  const [pw, setPw] = useState("");
  const navigate = useNavigate();
  async function save() {
    if (pw.length < 8) { toast.error("Password must be at least 8 characters"); return; }
    const { error } = await supabase.auth.updateUser({ password: pw });
    if (error) { toast.error(error.message); return; }
    toast.success("Password updated");
    navigate({ to: "/dashboard" });
  }
  return (
    <main className="mx-auto max-w-sm px-5 py-20">
      <h1 className="text-4xl">New password</h1>
      <p className="mt-2 text-sm text-muted-foreground">Open this page from the link in your email.</p>
      <Input className="mt-8" type="password" placeholder="At least 8 characters" value={pw} onChange={(e) => setPw(e.target.value)} />
      <Button className="mt-4 w-full" onClick={save}>Update password</Button>
    </main>
  );
}
