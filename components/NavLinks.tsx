"use client";

// Navegación con estado activo (usePathname) — la sección actual se
// marca con el chip relleno.
import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/", label: "Álbum" },
  { href: "/cards", label: "Vitrina" },
  { href: "/bracket", label: "Bracket" },
  { href: "/estadisticas", label: "Stats" },
] as const;

function isActive(pathname: string, href: string): boolean {
  if (href === "/") {
    return pathname === "/" || pathname.startsWith("/grupos");
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function NavLinks() {
  const pathname = usePathname();

  return (
    <>
      {NAV.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`rounded-full px-3 py-1.5 font-display text-xs font-semibold uppercase tracking-wider transition-colors sm:px-4 ${
              active
                ? "bg-line/10 text-line"
                : "text-line/60 hover:bg-line/5 hover:text-line"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </>
  );
}
