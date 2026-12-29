import { afterEach, expect, it, vi } from "vitest";
import { warmPrivateRoutes } from "@/modules/finance/route-warmup";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

it("warms every other private page once per tab with two requests at most", async () => {
  vi.stubEnv("NODE_ENV", "development");
  let started = false;
  vi.stubGlobal("sessionStorage", { getItem: () => started, setItem: () => { started = true; } });
  let active = 0;
  let peak = 0;
  const request = vi.fn(async (path: string) => {
    peak = Math.max(peak, ++active);
    await Promise.resolve();
    active--;
    if (path === "/movimientos") throw new Error("offline");
    return new Response();
  });
  vi.stubGlobal("fetch", request);

  await Promise.all([warmPrivateRoutes("/dashboard"), warmPrivateRoutes("/dashboard")]);
  await warmPrivateRoutes("/perfil");

  expect(peak).toBe(2);
  expect(request.mock.calls.map(([path]) => path).sort()).toEqual([
    "/categorias", "/cuentas", "/metas", "/movimientos", "/perfil", "/presupuestos",
  ]);
  expect(request).toHaveBeenCalledWith("/perfil", expect.objectContaining({
    credentials: "same-origin",
    redirect: "manual",
    cache: "no-store",
  }));
});

it("includes dashboard when entering through profile", async () => {
  vi.stubEnv("NODE_ENV", "development");
  let started = false;
  vi.stubGlobal("sessionStorage", { getItem: () => started, setItem: () => { started = true; } });
  const request = vi.fn(async (path: string) => new Response(path));
  vi.stubGlobal("fetch", request);
  await warmPrivateRoutes("/perfil");
  const paths = request.mock.calls.map(([path]) => path);
  expect(paths).toContain("/dashboard");
  expect(paths).not.toContain("/perfil");
});

it("makes no requests in production", async () => {
  vi.stubEnv("NODE_ENV", "production");
  const request = vi.fn();
  vi.stubGlobal("fetch", request);
  await warmPrivateRoutes("/dashboard");
  expect(request).not.toHaveBeenCalled();
});
