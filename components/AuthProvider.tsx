"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
export interface Profile { id: string; full_name: string; phone: string | null; city: string | null; avatar_url: string | null; is_seller: boolean }
const Ctx = createContext<{ user: User | null; profile: Profile | null; ready: boolean; signOut: () => void; refreshProfile: () => Promise<void> }>({ user: null, profile: null, ready: false, signOut: () => {}, refreshProfile: async () => {} });
export const useAuth = () => useContext(Ctx);
export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null); const [profile, setProfile] = useState<Profile | null>(null);
  const [authed, setAuthed] = useState(false); const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    if (!supabase) { setAuthed(true); return; }
    supabase.auth.getUser().then(({ data }) => { setUser(data.user); setAuthed(true); });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setUser(s?.user ?? null));
    return () => sub.subscription.unsubscribe();
  }, []);
  const refreshProfile = useCallback(async () => {
    if (!supabase || !user) { setProfile(null); setLoaded(true); return; }
    const { data } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
    setProfile(data as Profile | null); setLoaded(true);
  }, [user]);
  useEffect(() => { setLoaded(false); if (authed) refreshProfile(); }, [authed, refreshProfile]);
  return <Ctx.Provider value={{ user, profile, ready: authed && loaded, signOut: () => supabase?.auth.signOut(), refreshProfile }}>{children}</Ctx.Provider>;
}
