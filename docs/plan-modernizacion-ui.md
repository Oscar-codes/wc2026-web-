# Plan de Modernización UI — El Álbum × Agntix

> Fusión: mantener la identidad futbolera de El Álbum (verde cancha, tiers, cards)
> adoptando el lenguaje visual de la plantilla Agntix (dark editorial, tipografía
> gigante, hairlines, acentos neón). Referencias: `agntix/index-dark.html`,
> `agntix/about-creative-dark.html`, `agntix/assets/css/main.css`.

## Decisiones de diseño

### Paleta v2 (de "azul estadio" a "negro editorial")
| Token | Antes | Ahora | Origen Agntix |
|---|---|---|---|
| `pitch-950` (fondo) | #0a1128 azul | **#0E0F11** | `--tp-common-black-7` |
| `pitch-900` (superficie) | #14213d | **#141414** | `--tp-common-black` |
| `pitch-800` (cards/bordes) | #1f2e52 | **#1A1B1E** | `--tp-common-black-8` |
| `line` (texto) | #e8e4d8 | **#F9F4E8** (crema Agntix) | subtitle cream |
| `grass` (acento) | #22c55e | **#A0FF27** (verde neón) | `--tp-theme-green` |
| `signal` (vivo/alertas) | #f59e0b | **#FF4851** (rojo Agntix) | `--tp-common-red` |
| `gold-soft` (nuevo) | — | #FFC446 | `--tp-common-yellow` |
| Bordes | pitch-800 sólido | **white/10 hairline** | dark mode Agntix |
- Tiers NO cambian (plata/oro/holo ya funcionan) — solo el neón `grass` toca sus alrededores.
- `signal` pasa a rojo para EN VIVO; el ámbar queda para tiers/upgrades (`gold-soft`).

### Tipografía
- **Display: ClashDisplay** (local, woff2 desde `agntix/assets/fonts` → `app/fonts/`), vía `next/font/local`. Semibold/Bold.
- **Body: Inter** (se mantiene). Space Grotesk queda solo para números tabulares si hace falta → se elimina para simplificar.
- Títulos de sección estilo Agntix: **uppercase, tracking -0.03em, line-height ~0.85, tamaños clamp(2.5rem → 8rem)**.
- Patrón section-header: subtitle chico uppercase (crema, tracking amplio) + título gigante.

### Estructura / Layout
- **Header**: sticky + backdrop-blur + hairline inferior (patrón `tp-header-blur`).
- **Hero portada**: título gigante "EL ÁLBUM DEL MUNDIAL" estilo `tp-section-title-clash` + anillo de progreso + **marquee** de stats (partidos, goles, cards holo) — patrón text-slider Agntix.
- **Secciones**: separadas por hairlines `border-white/10`, padding vertical generoso (py-20/28).
- **Footer**: bloque redondeado 20px con margen (patrón `creative-footer-style`) + texto gigante de fondo.
- **Botones**: pill (rounded-full) con hover de relleno neón → texto negro (patrón `tp-btn-border-2`).

### Animaciones (ya tenemos GSAP + Lenis + Framer Motion)
- Reveal de títulos por palabra (split manual — SplitText es plugin pago, NO usar).
- Marquee CSS infinito (pausado con prefers-reduced-motion).
- Hovers: fill de botones, translate de cards, subrayados animados.
- NO portar: magic cursor, preloader, jQuery/Bootstrap/Swiper (nada de la plantilla se importa como código — solo patrones y tokens).

## Fases
1. **F1 — Base** ✦ tokens v2 en globals.css, ClashDisplay local, header sticky blur, footer redondeado, botón pill reutilizable, utilidades (section-title, hairline, marquee).
2. **F2 — Portada** ✦ hero editorial gigante + marquee de stats + secciones re-espaciadas.
3. **F3 — Interiores** ✦ grupos, vitrina, bracket, selección, card detalle y partido adoptan section-headers, hairlines y espaciados; el scrolly hereda tipografía display.
4. **F4 — Micro-interacciones** ✦ reveal de títulos, hovers, pulido responsive + reduced-motion.

## Reglas
- Las carpetas `agntix/` y `agntix-rtl/` son SOLO referencia (excluidas del repo vía .gitignore); no se importa su CSS/JS.
- Cada fase se verifica en el preview browser (desktop + 375px) antes de pasar a la siguiente.
- El contrato con la API y los componentes de datos (PlayerCard flip/holo, radar, momentum) no cambian de lógica — solo de vestimenta.
