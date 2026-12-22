"use client";

import dynamic from "next/dynamic";
import { useSyncExternalStore } from "react";

const CoffeeCanModel = dynamic(() => import("@/components/3d/CoffeeCan"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[420px] flex items-center justify-center bg-secondary/60 text-muted text-sm rounded-2xl">
      Loading interactive 3D preview...
    </div>
  ),
});

function subscribeReducedMotion(callback: () => void) {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

function getReducedMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getServerSnapshot() {
  return false;
}

export default function Concept3DViewer() {
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getServerSnapshot
  );

  if (reducedMotion) {
    return (
      <div className="w-full rounded-2xl border border-foreground/15 bg-secondary/50 p-10 text-center">
        <p className="font-heading text-2xl font-bold text-foreground mb-2">
          Interactive 3D Preview Paused
        </p>
        <p className="text-sm text-muted max-w-md mx-auto">
          Reduced motion is enabled in your system preferences, so the WebGL canvas is paused automatically.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-foreground/15 bg-secondary/40 overflow-hidden">
      <CoffeeCanModel />
      <div className="px-5 py-3 border-t border-foreground/10 bg-background/80 text-xs text-muted flex flex-wrap justify-between gap-2">
        <span>Interactive WebGL Product Concept (Drag to rotate)</span>
        <span>Studio R&amp;D Experiment</span>
      </div>
    </div>
  );
}
