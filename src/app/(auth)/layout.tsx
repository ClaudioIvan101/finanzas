import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-dvh bg-background lg:h-dvh lg:grid-cols-[minmax(360px,44%)_1fr] lg:overflow-hidden">
      <aside className="hidden flex-col justify-between border-r border-border bg-accent p-8 xl:p-12 lg:flex">
        <Link
          href="/"
          className="inline-flex w-fit items-center gap-2.5 rounded-lg transition-opacity hover:opacity-80"
        >
          <Image
            src="/logo.png"
            alt="Logo de MiSaaS"
            width={34}
            height={34}
            priority
            className="size-[34px] brand-mark object-contain"
          />
          <span className="text-lg font-semibold tracking-tight text-foreground">
            MiSaaS
          </span>
        </Link>

        <div className="max-w-sm space-y-4">
          <h2 className="text-3xl font-semibold leading-tight tracking-[-0.025em] text-foreground text-balance">
            Claridad para tus finanzas personales.
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Accedé a tu cuenta para continuar en tu espacio privado. Simple,
            ordenado y seguro desde el primer ingreso.
          </p>
        </div>

        <div className="flex items-center justify-between border-t border-border pt-5 text-xs text-muted-foreground">
          <span>MiSaaS</span>
          <span>Acceso privado</span>
        </div>
      </aside>

      <div className="flex min-h-dvh flex-col px-6 py-5 sm:px-10 lg:h-dvh lg:overflow-y-auto lg:px-14 lg:py-6">
        <div className="flex items-center lg:hidden">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 rounded-lg transition-opacity hover:opacity-80"
          >
            <Image
              src="/logo.png"
              alt="Logo de MiSaaS"
              width={32}
              height={32}
              priority
              className="size-8 brand-mark object-contain"
            />
            <span className="text-lg font-semibold tracking-tight text-foreground">
              MiSaaS
            </span>
          </Link>
        </div>

        <main className="mx-auto flex w-full max-w-[380px] flex-1 flex-col justify-center py-4 lg:py-6">
          {children}
        </main>
      </div>
    </div>
  );
}


