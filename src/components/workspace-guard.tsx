"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ApiUser, apiRequest, saveStoredUser } from "@/lib/api";

export function WorkspaceGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    const token = localStorage.getItem("learnova_access_token");
    if (!token) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }
    apiRequest<ApiUser>("/users/me")
      .then((user) => {
        if (!active) return;
        saveStoredUser(user);
        setReady(true);
      })
      .catch(() => {
        if (active) router.replace("/login");
      });
    return () => { active = false; };
  }, [pathname, router]);

  if (!ready) return <div className="workspace-loading">Preparing your learning space…</div>;
  return <>{children}</>;
}
