"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock,
  KeyRound,
  LogOut,
  Mail,
  Moon,
  SunMedium,
} from "lucide-react";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import { useIsHydrated } from "@/components/auth/use-is-hydrated";
import { Spinner } from "@/components/ui/spinner";
import { authClient } from "@/modules/auth/client";
import { TelegramSettings, type TelegramStatus } from "@/modules/telegram/settings";

export interface ProfileStats {
  accounts: number;
  entries: number;
  budgets: number;
  goals: number;
}

export interface ProfileUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  emailVerified: boolean;
  createdAt?: string | null;
}

function getInitials(name: string, email: string) {
  const source = name.trim() || email.trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0]?.[0] ?? ""}${parts[1]?.[0] ?? ""}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

function formatMemberSince(iso: string | null | undefined) {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString("es-AR", {
    month: "long",
    year: "numeric",
  });
}

export function ProfileView({
  user,
  stats,
  telegram,
}: {
  user: ProfileUser;
  stats: ProfileStats;
  telegram: TelegramStatus;
}) {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const hydrated = useIsHydrated();
  const [name, setName] = useState(user.name);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imageFailed, setImageFailed] = useState(false);

  const memberSince = formatMemberSince(user.createdAt);
  const initials = getInitials(user.name, user.email);
  const isDirty = name.trim() !== user.name.trim();
  const isDark = hydrated && resolvedTheme === "dark";

  async function handleSaveName(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleaned = name.trim();
    if (cleaned.length < 2) {
      setError("Ingresá un nombre de al menos 2 caracteres.");
      return;
    }
    if (cleaned.length > 80) {
      setError("El nombre no puede superar los 80 caracteres.");
      return;
    }

    setError(null);
    setSaving(true);
    try {
      const result = await authClient.updateUser({ name: cleaned });
      if (result.error) {
        setError(result.error.message || "No se pudo actualizar tu nombre.");
        return;
      }
      toast.success("Nombre actualizado");
      router.refresh();
    } catch {
      setError("No se pudo conectar con el servicio de autenticación.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="pb-6">
      <div className="my-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/dashboard"
            className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-ink"
          >
            <ArrowLeft size={14} aria-hidden="true" />
            Volver al resumen
          </Link>
          <h1 className="text-[1.65rem] leading-tight font-extrabold tracking-[-0.03em] text-foreground">
            Mi perfil
          </h1>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,320px)_1fr] lg:items-start">
        <aside className="rounded-[22px] border border-border bg-card p-6">
          <div className="flex flex-col items-center text-center">
            <div className="relative flex size-20 items-center justify-center overflow-hidden rounded-full border border-border bg-accent text-xl font-bold text-ink">
              {user.image && !imageFailed ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={user.image}
                  alt={user.name || user.email}
                  referrerPolicy="no-referrer"
                  onError={() => setImageFailed(true)}
                  className="size-full object-cover"
                />
              ) : (
                <span aria-hidden="true">{initials}</span>
              )}
            </div>

            <h2 className="mt-4 max-w-full truncate text-lg font-bold tracking-[-0.02em] text-foreground">
              {user.name || "Sin nombre"}
            </h2>
            <p className="mt-0.5 max-w-full truncate text-sm text-muted-foreground">
              {user.email}
            </p>

            <span
              className={`mt-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                user.emailVerified
                  ? "bg-[var(--goodbg)] text-[var(--good)]"
                  : "bg-secondary text-muted-foreground"
              }`}
            >
              {user.emailVerified ? (
                <>
                  <CheckCircle2 size={13} aria-hidden="true" />
                  Correo verificado
                </>
              ) : (
                <>
                  <Clock size={13} aria-hidden="true" />
                  Verificación pendiente
                </>
              )}
            </span>
          </div>

          <div className="mt-6 border-t border-border pt-5">
            {memberSince && (
              <p className="mb-4 flex items-center justify-center gap-1.5 text-xs font-medium text-muted-foreground">
                <CalendarDays size={14} aria-hidden="true" />
                Miembro desde {memberSince}
              </p>
            )}

            <dl className="grid grid-cols-2 gap-2.5">
              <div className="rounded-xl bg-secondary/60 px-3 py-2.5 text-center">
                <dt className="text-[11px] font-medium text-muted-foreground">
                  Cuentas
                </dt>
                <dd className="mt-0.5 text-base font-bold text-foreground tabular-nums">
                  {stats.accounts}
                </dd>
              </div>
              <div className="rounded-xl bg-secondary/60 px-3 py-2.5 text-center">
                <dt className="text-[11px] font-medium text-muted-foreground">
                  Movimientos
                </dt>
                <dd className="mt-0.5 text-base font-bold text-foreground tabular-nums">
                  {stats.entries}
                </dd>
              </div>
              <div className="rounded-xl bg-secondary/60 px-3 py-2.5 text-center">
                <dt className="text-[11px] font-medium text-muted-foreground">
                  Presupuestos
                </dt>
                <dd className="mt-0.5 text-base font-bold text-foreground tabular-nums">
                  {stats.budgets}
                </dd>
              </div>
              <div className="rounded-xl bg-secondary/60 px-3 py-2.5 text-center">
                <dt className="text-[11px] font-medium text-muted-foreground">
                  Metas
                </dt>
                <dd className="mt-0.5 text-base font-bold text-foreground tabular-nums">
                  {stats.goals}
                </dd>
              </div>
            </dl>
          </div>
        </aside>

        <div className="flex flex-col gap-5">
          <section className="rounded-[22px] border border-border bg-card p-6">
            <h2 className="text-base font-bold tracking-[-0.02em] text-foreground">
              Datos personales
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Actualizá cómo se muestra tu nombre dentro de Finanstly.
            </p>

            <form onSubmit={handleSaveName} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="profile-name"
                  className="block text-xs font-semibold text-muted-foreground"
                >
                  Nombre completo
                </label>
                <input
                  id="profile-name"
                  name="name"
                  type="text"
                  maxLength={80}
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value);
                    if (error) setError(null);
                  }}
                  disabled={saving}
                  className="mt-1.5 block h-10 w-full rounded-xl border border-input bg-background px-3 text-sm font-medium text-foreground outline-none transition-[border-color,box-shadow] hover:border-foreground/25 focus:border-primary focus:ring-2 focus:ring-primary/15 disabled:opacity-60"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-email"
                  className="block text-xs font-semibold text-muted-foreground"
                >
                  Correo electrónico
                </label>
                <div className="relative mt-1.5">
                  <Mail
                    size={15}
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground"
                  />
                  <input
                    id="profile-email"
                    type="email"
                    readOnly
                    value={user.email}
                    className="block h-10 w-full rounded-xl border border-border bg-secondary/50 pr-3 pl-9 text-sm font-medium text-muted-foreground outline-none"
                  />
                </div>
                <p className="mt-1.5 text-xs text-muted-foreground">
                  El correo está gestionado por tu proveedor de autenticación.
                </p>
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-lg bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive"
                >
                  {error}
                </p>
              )}

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={saving || !isDirty}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-white transition-all hover:bg-[var(--primary-hover)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving && <Spinner className="size-4 text-white" />}
                  {saving ? "Guardando…" : "Guardar cambios"}
                </button>
              </div>
            </form>
          </section>

          <section className="rounded-[22px] border border-border bg-card p-6">
            <h2 className="text-base font-bold tracking-[-0.02em] text-foreground">
              Apariencia
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Elegí entre modo claro u oscuro. La primera visita sigue tu
              sistema.
            </p>

            <div
              role="group"
              aria-label="Seleccionar tema"
              className="mt-4 grid grid-cols-2 gap-3 sm:max-w-xs"
            >
              <button
                type="button"
                disabled={!hydrated}
                aria-pressed={!isDark}
                onClick={() => setTheme("light")}
                className={`inline-flex h-11 items-center justify-center gap-2 rounded-xl border text-sm font-semibold transition-all active:scale-[0.98] ${
                  !isDark
                    ? "border-primary bg-accent text-ink"
                    : "border-border bg-background text-muted-foreground hover:bg-secondary hover:text-foreground"
                }`}
              >
                <SunMedium size={17} strokeWidth={2} aria-hidden="true" />
                Claro
              </button>

              <button
                type="button"
                disabled={!hydrated}
                aria-pressed={isDark}
                onClick={() => setTheme("dark")}
                className={`inline-flex h-11 items-center justify-center gap-2 rounded-xl border text-sm font-semibold transition-all active:scale-[0.98] ${
                  isDark
                    ? "border-primary bg-accent text-ink"
                    : "border-border bg-background text-muted-foreground hover:bg-secondary hover:text-foreground"
                }`}
              >
                <Moon size={16} strokeWidth={2} aria-hidden="true" />
                Oscuro
              </button>
            </div>
          </section>

          <TelegramSettings initial={telegram.official} personal={telegram.personal} />

          <section className="rounded-[22px] border border-border bg-card p-6">
            <h2 className="text-base font-bold tracking-[-0.02em] text-foreground">
              Seguridad y sesión
            </h2>

            <div className="mt-4 divide-y divide-border">
              <div className="flex flex-wrap items-center justify-between gap-3 py-3.5 first:pt-1">
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    Contraseña
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Si ingresás con correo y contraseña, podés solicitar un
                    enlace de cambio.
                  </p>
                </div>
                <Link
                  href="/auth/forgot-password"
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border bg-background px-3.5 text-xs font-semibold text-foreground transition-colors hover:bg-secondary active:scale-[0.98]"
                >
                  <KeyRound size={14} aria-hidden="true" />
                  Restablecer
                </Link>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 py-3.5 last:pb-0">
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    Cerrar sesión
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Finalizá tu sesión actual en este dispositivo.
                  </p>
                </div>
                <Link
                  href="/auth/sign-out"
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-destructive/30 bg-destructive/5 px-3.5 text-xs font-semibold text-destructive transition-colors hover:bg-destructive/10 active:scale-[0.98]"
                >
                  <LogOut size={14} aria-hidden="true" />
                  Cerrar sesión
                </Link>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
