"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { AuthProvider } from "@/components/auth/auth-provider";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { authClient } from "@/modules/auth/client";
import { authLocalization } from "@/modules/auth/localization";
import { getSafeRedirectPath } from "@/modules/auth/redirect";

export function AuthProviders({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [queryClient] = useState(() => new QueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider
          authClient={authClient}
          localization={authLocalization}
          socialProviders={["google"]}
          Link={Link}
          redirectTo="/dashboard"
          navigate={({ to, replace }) => {
            const target = getSafeRedirectPath(to, window.location.origin, "/");
            if (replace) {
              router.replace(target);
            } else {
              router.push(target);
            }
          }}
        >
          {children}
          <Toaster position="top-right" richColors />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}
