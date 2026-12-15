"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/**
 * Re-reads the page's data every few seconds while the tab is visible, so an order
 * TrueMed Capture fills in leaves Pre Accessioning and shows up in All Requisitions
 * without a manual reload. Ticked rows and open dialogs are kept (client state).
 * ponytail: polling; a Supabase realtime subscription if the delay ever matters.
 */
export function AutoRefresh({ seconds = 5 }: { seconds?: number }) {
  const router = useRouter();
  useEffect(() => {
    const tick = () => { if (document.visibilityState === "visible") router.refresh(); };
    const id = window.setInterval(tick, seconds * 1000);
    document.addEventListener("visibilitychange", tick);
    return () => { window.clearInterval(id); document.removeEventListener("visibilitychange", tick); };
  }, [router, seconds]);
  return null;
}
