import { viewPaths } from "@better-auth-ui/core";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Auth } from "@/components/auth/auth";

const validAuthPaths = new Set<string>(Object.values(viewPaths.auth));

export const metadata: Metadata = {
  title: "Autenticación — Finanstly",
  description: "Iniciá sesión, creá tu cuenta o recuperá el acceso a Finanstly.",
};

export function generateStaticParams() {
  return Object.values(viewPaths.auth).map((path) => ({ path }));
}

export default async function AuthPage({
  params,
}: {
  params: Promise<{ path: string }>;
}) {
  const { path } = await params;

  if (!validAuthPaths.has(path)) {
    notFound();
  }

  return (
    <Auth
      path={path}
      socialPosition="top"
      className="w-full max-w-none gap-0 border-0 bg-transparent p-0 py-0 shadow-none ring-0"
    />
  );
}
