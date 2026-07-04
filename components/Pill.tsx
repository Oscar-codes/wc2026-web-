// Botón pill con efectos (flip de label + glow + flecha rotatoria).
// Server Component — los efectos son CSS puro (ver globals.css .btn-pill).
import Link from "next/link";

interface PillProps {
  href: string;
  children: string;
  solid?: boolean;
  className?: string;
}

export default function Pill({ href, children, solid = false, className = "" }: PillProps) {
  return (
    <Link
      href={href}
      className={`btn-pill ${solid ? "btn-pill-solid" : ""} ${className}`}
    >
      <span className="pill-label" data-text={children}>
        <span>{children}</span>
      </span>
      <span className="pill-icon" aria-hidden>
        →
      </span>
    </Link>
  );
}
