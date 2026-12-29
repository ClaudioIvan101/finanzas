import { sectionRoutes } from "./format";

const sessionKey = "finance:dev-route-warmup";

export async function warmPrivateRoutes(currentPath: string, signal?: AbortSignal) {
  if (process.env.NODE_ENV !== "development" || signal?.aborted) return;

  try {
    if (sessionStorage.getItem(sessionKey)) return;
    sessionStorage.setItem(sessionKey, "1");
  } catch {
    // Skip optional work if the browser blocks session storage.
    return;
  }

  const pending = [...Object.values(sectionRoutes), "/perfil"].filter(
    (path) => path !== currentPath,
  );

  async function worker() {
    while (!signal?.aborted) {
      const path = pending.shift();
      if (!path) return;
      try {
        const response = await fetch(path, {
          credentials: "same-origin",
          redirect: "manual",
          cache: "no-store",
          priority: "low",
          signal,
        });
        // Wait for the streamed response before starting another compilation.
        await response.arrayBuffer();
      } catch {
        // A failed warm-up must not prevent navigation or block other pages.
      }
    }
  }

  await Promise.all([worker(), worker()]);
}
