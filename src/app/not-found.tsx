import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col items-center justify-center px-6 text-center">
      <p className="text-sm font-medium text-primary">Error 404</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">
        Página no encontrada
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        La ruta que buscás no existe o fue movida. Podés volver al inicio o
        continuar en tu panel de finanzas.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link href="/" className={buttonVariants({ variant: "default" })}>
          Volver al inicio
        </Link>
        <Link
          href="/dashboard"
          className={buttonVariants({ variant: "outline" })}
        >
          Ir al panel
        </Link>
      </div>
    </main>
  );
}
