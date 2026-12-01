import { useQuery } from "@tanstack/react-query";
import type { Session } from "@supabase/supabase-js";

import { supabase } from "@/integrations/supabase/client";

export const SESSION_USER_KEY = ["session-user"] as const;

export type SessionUser = { id: string; email: string | null };

export function toSessionUser(session: Session | null): SessionUser | null {
  return session ? { id: session.user.id, email: session.user.email ?? null } : null;
}

/**
 * Who is signed in, for display only. The cache entry is kept current by the single
 * onAuthStateChange listener in __root.tsx; `undefined` means "not known yet".
 */
export function useSessionUser() {
  return useQuery({
    queryKey: SESSION_USER_KEY,
    queryFn: async () => toSessionUser((await supabase.auth.getSession()).data.session),
    staleTime: Infinity,
  });
}
