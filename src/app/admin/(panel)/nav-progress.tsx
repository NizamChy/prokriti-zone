"use client";

import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

type Phase = "idle" | "loading" | "done";

/** Where a click or GET form would take us, or null when it stays on this page / leaves the app. */
function target(url: URL) {
  if (url.origin !== location.origin) return null;
  if (url.pathname === location.pathname && url.search === location.search) return null;
  return url;
}

/**
 * A thin gold bar at the top of the admin panel. It starts the moment a link or a search form is
 * used and finishes when the new page's URL lands, so every click shows that something is happening.
 */
export function NavProgress() {
  const url = `${usePathname()}?${useSearchParams()}`;
  const [phase, setPhase] = useState<Phase>("idle");
  const [seen, setSeen] = useState(url);

  if (url !== seen) {
    setSeen(url);
    if (phase === "loading") setPhase("done");
  }

  useEffect(() => {
    if (phase === "idle") return;
    // "done" fades out quickly; "loading" gives up after a while so the bar never hangs.
    const t = setTimeout(() => setPhase(phase === "done" ? "idle" : "done"), phase === "done" ? 450 : 12000);
    return () => clearTimeout(t);
  }, [phase]);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || a.hasAttribute("download") || (a.target && a.target !== "_self")) return;
      if (target(new URL(a.href, location.href))) setPhase("loading");
    }
    function onSubmit(e: SubmitEvent) {
      const form = e.target as HTMLFormElement;
      if (form.method.toLowerCase() !== "get" || form.getAttribute("action")?.startsWith("javascript")) return;
      const url = new URL(form.action, location.href);
      url.search = new URLSearchParams(new FormData(form) as unknown as Record<string, string>).toString();
      if (target(url)) setPhase("loading");
    }
    document.addEventListener("click", onClick, true);
    document.addEventListener("submit", onSubmit, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("submit", onSubmit, true);
    };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px]">
      <div
        className={`bg-gold-gradient h-full rounded-r-full shadow-[0_0_10px_rgba(200,150,30,0.7)] ${
          phase === "idle"
            ? "w-0 opacity-0"
            : phase === "loading"
              ? "w-[85%] opacity-100 transition-[width] duration-[6000ms] ease-out"
              : "w-full opacity-0 transition-[width,opacity] duration-300 [transition-delay:0ms,150ms]"
        }`}
      />
    </div>
  );
}
