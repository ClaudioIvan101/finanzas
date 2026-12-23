"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { UserButton } from "@/components/auth/user/user-button";
import { ThemePicker } from "@/components/theme-picker";
import {
  mobileSectionLabels,
  sectionRoutes,
  sections,
  type Section,
} from "../format";
import styles from "../dashboard.module.css";

export function FinanceHeader({
  preview = false,
  activeSection,
  onSelectSection,
}: {
  preview?: boolean;
  activeSection?: Section;
  onSelectSection?: (section: Section) => void;
}) {
  const pathname = usePathname();
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const currentHref =
    pendingHref && pendingHref !== pathname ? pendingHref : pathname;
  const keys = Object.keys(sections) as Section[];

  return (
    <header className={styles.header}>
      <Link className={styles.brand} href={preview ? "/" : "/dashboard"}>
        <Image
          width={34}
          height={34}
          src="/logo.png"
          alt="Logo de MiSaaS"
          className="size-[34px] object-contain"
        />
        MiSaaS
      </Link>

      <nav aria-label="Finanzas">
        {keys.map((key) => {
          const href = sectionRoutes[key];
          const isActive = preview
            ? key === activeSection
            : currentHref === href;
          const label = (
            <>
              <span className="hidden sm:inline">{sections[key]}</span>
              <span className="sm:hidden">{mobileSectionLabels[key]}</span>
            </>
          );

          if (preview) {
            return (
              <button
                aria-pressed={isActive}
                key={key}
                onClick={() => onSelectSection?.(key)}
              >
                {label}
              </button>
            );
          }

          return (
            <Link
              aria-current={pathname === href ? "page" : undefined}
              data-active={isActive ? "true" : undefined}
              href={href}
              prefetch
              key={key}
              onClick={() => {
                if (href !== pathname) setPendingHref(href);
              }}
            >
              {label}
            </Link>
          );
        })}
      </nav>

      <div className={styles.profile}>
        <ThemePicker />
        {preview ? (
          <Link className={styles.login} href="/login">
            Ingresar <ArrowUpRight size={17} />
          </Link>
        ) : (
          <UserButton align="end" hideSettings />
        )}
      </div>
    </header>
  );
}
