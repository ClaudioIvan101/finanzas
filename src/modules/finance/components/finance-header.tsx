"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import {
  ArrowUpDown,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Flag,
  Grid2X2,
  Layers2,
  Menu,
  MessagesSquare,
  SlidersHorizontal,
  User,
  X,
  type LucideIcon,
} from "lucide-react";
import { UserButton } from "@/components/auth/user/user-button";
import { ThemePicker } from "@/components/theme-picker";
import { sectionRoutes, sections, type Section } from "../format";
import styles from "../dashboard.module.css";

type NavItem = Section | "inbox";

const sectionIcons: Record<NavItem, LucideIcon> = {
  overview: Grid2X2,
  entries: ArrowUpDown,
  accounts: CreditCard,
  inbox: MessagesSquare,
  budgets: SlidersHorizontal,
  categories: Layers2,
  goals: Flag,
};
const navOrder = Object.keys(sectionIcons) as NavItem[];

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
  const toggleRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const toggleLabel = collapsed ? "Expandir barra lateral" : "Contraer barra lateral";
  const SidebarIcon = collapsed ? ChevronRight : ChevronLeft;

  function closeMenu() {
    if (open) {
      setOpen(false);
      toggleRef.current?.focus();
    }
  }

  return (
    <header
      className={styles.header}
      data-collapsed={collapsed}
      onKeyDown={(event) => {
        if (event.key === "Escape" && !event.defaultPrevented) closeMenu();
      }}
    >
      <Link
        className={styles.brand}
        aria-label="Finanstly"
        title={collapsed ? "Finanstly" : undefined}
        href={preview ? "/" : "/dashboard"}
        onNavigate={closeMenu}
      >
        <Image
          width={34}
          height={34}
          src="/logo.png"
          alt=""
          className="size-[34px] object-contain"
        />
        <span className={styles.label}>Finanstly</span>
      </Link>

      <button
        type="button"
        className={styles.sidebarToggle}
        aria-controls="finance-menu"
        aria-expanded={!collapsed}
        aria-label={toggleLabel}
        title={toggleLabel}
        onClick={() => {
          setOpen(false);
          setCollapsed(!collapsed);
        }}
      >
        <SidebarIcon size={18} aria-hidden="true" />
      </button>

      <button
        type="button"
        ref={toggleRef}
        className={styles.menuToggle}
        aria-expanded={open}
        aria-controls="finance-menu"
        aria-label={open ? "Cerrar menú" : "Abrir menú"}
        onClick={() => setOpen(!open)}
      >
        {open ? <X size={21} /> : <Menu size={21} />}
      </button>

      <div id="finance-menu" className={styles.menu}>
        <nav aria-label="Finanzas">
          {navOrder.map((key) => {
            if (preview && key === "inbox") return null;
            const href = key === "inbox" ? "/inbox" : sectionRoutes[key];
            const name = key === "inbox" ? "Inbox" : sections[key];
            const Icon = sectionIcons[key];
            const isActive = preview ? key === activeSection : pathname === href;
            const label = (
              <>
                <Icon
                  size={18}
                  strokeWidth={1.5}
                  aria-hidden="true"
                  className="shrink-0"
                />
                <span className={styles.label}>{name}</span>
              </>
            );

            if (preview && key !== "inbox") {
              return (
                <button
                  aria-label={name}
                  title={collapsed ? name : undefined}
                  aria-pressed={isActive}
                  key={key}
                  onClick={() => {
                    onSelectSection?.(key);
                    closeMenu();
                  }}
                >
                  {label}
                </button>
              );
            }

            return (
              <Link
                aria-label={name}
                title={collapsed ? name : undefined}
                aria-current={isActive ? "page" : undefined}
                href={href}
                prefetch
                key={key}
                onNavigate={closeMenu}
              >
                {label}
              </Link>
            );
          })}
        </nav>

        <div className={styles.profile}>
          <ThemePicker />
          {preview ? (
            <Link className={styles.login} href="/login" aria-label="Ingresar" title="Ingresar">
              <span className={styles.label}>Ingresar</span>
              <ArrowUpRight size={17} />
            </Link>
          ) : (
            <UserButton
              align="end"
              size={collapsed && !open ? "icon" : "default"}
              className={collapsed && !open ? "size-10 justify-center" : "min-w-0 flex-1 px-1"}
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
      </div>
    </header>
  );
}
