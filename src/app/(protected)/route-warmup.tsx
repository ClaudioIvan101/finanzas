"use client";

import { useEffect } from "react";
import { warmPrivateRoutes } from "@/modules/finance/route-warmup";

export function RouteWarmup() {
  useEffect(() => {
    const controller = new AbortController();
    let timer: number | undefined;
    function schedule() {
      timer = window.setTimeout(() => {
        void warmPrivateRoutes(window.location.pathname, controller.signal);
      }, 500);
    }

    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });

    return () => {
      window.removeEventListener("load", schedule);
      window.clearTimeout(timer);
      controller.abort();
    };
  }, []);

  return null;
}
