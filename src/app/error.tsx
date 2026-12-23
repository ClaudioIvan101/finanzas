"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Button, buttonVariants } from "@/components/ui/button";

export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col items-center justify-center px-6 text-center">
      <p className="text-sm font-medium text-destructive">Error inesperado</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">
        Algo salió mal
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        Ocurrió un problema al cargar esta sección. Podés reintentar o volver al
        inicio.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Button type="button" onClick={() => retry()}>
          Reintentar
        </Button>
        <Link href="/" className={buttonVariants({ variant: "outline" })}>
          Volver al inicio
        </Link>
      </div>
    </main>
  );
}
