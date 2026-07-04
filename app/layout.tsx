import type { Metadata } from "next";
import { Inter } from "next/font/google";
import localFont from "next/font/local";
import Link from "next/link";
import Footer from "@/components/Footer";
import NavLinks from "@/components/NavLinks";
import SmoothScroll from "@/components/SmoothScroll";
import ThemeToggle from "@/components/ThemeToggle";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

// Display del rediseño Agntix — local (agntix/assets/fonts → app/fonts)
const clash = localFont({
  variable: "--font-clash",
  src: [
    { path: "./fonts/ClashDisplay-Medium.woff2", weight: "500" },
    { path: "./fonts/ClashDisplay-Semibold.woff2", weight: "600" },
    { path: "./fonts/ClashDisplay-Bold.woff2", weight: "700" },
  ],
});

export const metadata: Metadata = {
  title: {
    default: "El Álbum · WC2026",
    template: "%s · El Álbum WC2026",
  },
  description:
    "Estadísticas del Mundial 2026 con lógica de álbum de cromos: las cards ganan rareza con rendimiento real en cancha.",
  openGraph: {
    siteName: "El Álbum · WC2026",
    locale: "es",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body className={`${inter.variable} ${clash.variable} font-sans antialiased min-h-dvh`}>
        {/* Anti-FOUC: aplica el tema guardado antes del primer paint */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem("theme")==="light")document.documentElement.classList.add("light")}catch(e){}`,
          }}
        />
        {/* Header sticky con blur (patrón tp-header-blur) */}
        <header id="top" className="hairline sticky top-0 z-40 border-b bg-pitch-950/70 backdrop-blur-md">
          <nav className="mx-auto flex max-w-7xl items-center gap-6 px-5 py-4">
            <Link
              href="/"
              className="whitespace-nowrap font-display text-base font-bold uppercase tracking-tight sm:text-lg"
            >
              El Álbum<span className="text-grass">*</span>
            </Link>
            <div className="ml-auto flex items-center gap-1 sm:gap-2">
              <NavLinks />
              <ThemeToggle />
            </div>
          </nav>
        </header>

        <SmoothScroll>
          <main className="mx-auto max-w-7xl px-5 py-10">{children}</main>

          <Footer />
        </SmoothScroll>
      </body>
    </html>
  );
}
