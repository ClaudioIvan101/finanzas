"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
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
  const keys = Object.keys(sections) as Section[];

  return (
    <header className={styles.header}>
      <Link className={styles.brand} href={preview ? "/" : "/dashboard"}>
        <Image
          className="brand-mark"
          width={40}
          height={40}
          src="/logo.png"
          alt=""
        />
        MiSaaS
      </Link>

      <nav aria-label="Finanzas">
        {keys.map((key) => {
          const isActive = preview
            ? key === activeSection
            : pathname === sectionRoutes[key];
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
              aria-current={isActive ? "page" : undefined}
              data-active={isActive ? "true" : undefined}
              href={sectionRoutes[key]}
              key={key}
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
