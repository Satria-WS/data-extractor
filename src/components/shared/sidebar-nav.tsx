"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  History,
  LayoutDashboard,
  Layers,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  {
    href: "/workspace",
    label: "Workspace",
    icon: Sparkles,
  },
  {
    href: "/history",
    label: "History",
    icon: History,
  },
  {
    href: "/schemas",
    label: "Templates",
    icon: Layers,
  },
];

export function SidebarNav({ horizontal = false }: { horizontal?: boolean }) {
  const pathname = usePathname();

  return (
    <nav
      className={cn(
        horizontal
          ? "flex items-center gap-1 overflow-x-auto"
          : "grid gap-1",
      )}
    >
      {horizontal ? (
        <Link
          href="/workspace"
          className="mr-2 flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground lg:hidden"
          aria-label="Structura AI home"
        >
          <LayoutDashboard className="size-4" />
        </Link>
      ) : null}
      {links.map((link) => {
        const active =
          pathname === link.href || pathname.startsWith(`${link.href}/`);
        const Icon = link.icon;

        return (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              "inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              active
                ? "bg-sidebar-accent text-sidebar-accent-foreground"
                : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground",
              horizontal && "shrink-0",
            )}
          >
            <Icon className="size-4" />
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
