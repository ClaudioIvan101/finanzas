"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUpDown,
  ArrowUpRight,
  CreditCard,
  Flag,
  Grid2X2,
  Layers2,
  SlidersHorizontal,
  User,
  type LucideIcon,
} from "lucide-react";
import { UserButton } from "@/components/auth/user/user-button";
import { ThemePicker } from "@/components/theme-picker";
import {
  mobileSectionLabels,
  sectionRoutes,
  sections,
  type Section,
} from "../format";
import styles from "../dashboard.module.css";

const sectionIcons: Record<Section, LucideIcon> = {
  overview: Grid2X2,
  entries: ArrowUpDown,
  accounts: CreditCard,
  budgets: SlidersHorizontal,
  categories: Layers2,
  goals: Flag,
};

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
  const navRef = useRef<HTMLElement>(null);
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const currentHref =
    pendingHref && pendingHref !== pathname ? pendingHref : pathname;
  const keys = Object.keys(sections) as Section[];

  useEffect(() => {
    const activeEl = navRef.current?.querySelector<HTMLElement>(
      '[data-active="true"], [aria-pressed="true"]',
    );
    activeEl?.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    });
  }, [currentHref, activeSection]);

  return (
    <header className={styles.header}>
      <Link className={styles.brand} href={preview ? "/" : "/dashboard"}>
        <Image
          width={34}
          height={34}
          src="/logo.png"
          alt="Logo de Finanstly"
          className="size-[34px] object-contain"
        />
        Finanstly
      </Link>

      <nav ref={navRef} aria-label="Finanzas">
        {keys.map((key) => {
          const href = sectionRoutes[key];
          const Icon = sectionIcons[key];
          const isActive = preview
            ? key === activeSection
            : currentHref === href;
          const label = (
            <>
              <Icon
                size={16}
                strokeWidth={1.5}
                aria-hidden="true"
                className="shrink-0"
              />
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
          <UserButton
            align="end"
            hideSettings
            links={[
              {
                label: "Ver perfil",
                href: "/perfil",
                icon: <User className="size-4 text-muted-foreground" />,
                visibility: "authenticated",
              },
            ]}
          />
        )}
      </div>
    </header>
  );
}
