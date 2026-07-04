"use client";

// Toggle dark/light. La clase vive en <html> (html.light re-define los
// tokens en globals.css); persiste en localStorage. El script anti-FOUC
// del layout aplica la clase antes del primer paint.
import { useEffect, useState } from "react";

export default function ThemeToggle() {
  const [light, setLight] = useState<boolean | null>(null);

  useEffect(() => {
    setLight(document.documentElement.classList.contains("light"));
  }, []);

  const toggle = () => {
    const next = !light;
    document.documentElement.classList.toggle("light", next);
    localStorage.setItem("theme", next ? "light" : "dark");
    setLight(next);
  };

  return (
    <button
      onClick={toggle}
      aria-label={light ? "Cambiar a versión dark" : "Cambiar a versión white"}
      className="hairline group relative grid h-8 w-8 place-items-center overflow-hidden rounded-full border transition-all hover:border-grass hover:text-grass hover:shadow-[0_0_14px_rgba(160,255,39,0.3)]"
    >
      {/* Sol y luna intercambian con rotación + fade */}
      <svg
        viewBox="0 0 24 24"
        className={`absolute h-4 w-4 transition-all duration-500 ${
          light === false ? "rotate-0 opacity-100" : "-rotate-90 opacity-0"
        }`}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4m11.4-11.4 1.4-1.4" />
      </svg>
      <svg
        viewBox="0 0 24 24"
        className={`absolute h-4 w-4 transition-all duration-500 ${
          light ? "rotate-0 opacity-100" : "rotate-90 opacity-0"
        }`}
        fill="currentColor"
      >
        <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
      </svg>
    </button>
  );
}
