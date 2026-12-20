"use client";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
function Form() {
  const r = useRouter(), sp = useSearchParams();
  const next = sp.get("next")?.startsWith("/") ? sp.get("next")! : "/";
  const [mode, setMode] = useState<"in" | "up">(sp.get("mode") === "up" ? "up" : "in");
  const [email, setEmail] = useState(""); const [pw, setPw] = useState(""); const [msg, setMsg] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setMsg("");
    if (!supabase) return setMsg("Supabase is not configured yet. Add your keys to .env.local (see README).");
    if (pw.length < 8) return setMsg("Use a password with at least 8 characters.");
    if (mode === "up") {
      const { data, error } = await supabase.auth.signUp({ email, password: pw });
      if (error) return setMsg(error.message);
      if (!data.session) return setMsg("Account created. Check your email to confirm, then log in.");
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password: pw });
      if (error) return setMsg(error.message);
    }
    r.push(next);
  }
  const inp = "w-full rounded-xl bg-paper px-4 py-3";
  return (
    <main className="mx-auto max-w-md px-4 py-16">
      <h1 className="font-serif text-4xl text-forest">{mode === "in" ? "Log in" : "Create your account"}</h1>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <label className="block text-sm">Email<input type="email" required value={email} onChange={e => setEmail(e.target.value)} className={inp} /></label>
        <label className="block text-sm">Password<input type="password" required value={pw} onChange={e => setPw(e.target.value)} className={inp} /></label>
        <button className="w-full rounded-full bg-forest py-3 text-cream hover:bg-forest-dark">{mode === "in" ? "Log in" : "Sign up"}</button>
        {msg && <p role="alert" className="rounded-xl bg-blush p-3 text-sm">{msg}</p>}
      </form>
      <button onClick={() => setMode(mode === "in" ? "up" : "in")} className="mt-4 text-sm text-forest underline">{mode === "in" ? "New here? Create an account" : "Have an account? Log in"}</button>
    </main>);
}
export default function Login() { return <Suspense><Form /></Suspense>; }
