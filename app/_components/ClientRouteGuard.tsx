"use client";

import { ReactNode, useEffect, useState } from "react";
import { createClient } from "../../lib/supabase/client";

export function ClientRouteGuard({ children, allowedRoles, nextPath }: { children: ReactNode; allowedRoles?: string[]; nextPath: string }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    const supabase = createClient();

    async function validate() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        window.location.replace(`/auth/login?next=${encodeURIComponent(nextPath)}`);
        return;
      }
      if (allowedRoles?.length) {
        const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
        if (!profile || !allowedRoles.includes(profile.role)) {
          window.location.replace("/account");
          return;
        }
      }
      if (active) setReady(true);
    }

    void validate();
    return () => { active = false; };
  }, [allowedRoles, nextPath]);

  return ready ? <>{children}</> : <main className="min-h-screen bg-[#F7FBFB]" aria-busy="true" />;
}
