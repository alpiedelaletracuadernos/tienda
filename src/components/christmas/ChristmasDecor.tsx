// src/components/christmas/ChristmasDecor.tsx
//
// "Al Pie se viste de Navidad": detalles de línea fina, con el mismo trazo
// que los íconos de la web (1.25–1.5) y los colores de la marca (turquesa)
// más el magenta del moño de la caja. Pocos y chicos: decoran, no compiten
// con las fotos ni con el precio. El vaivén respeta "reducir movimiento".
import { Hourglass } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Estrellita de cuatro puntas, de línea. Acompaña la palabra "Navidad". */
export function StarMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.25}
      strokeLinejoin="round"
      className={cn('h-3.5 w-3.5 shrink-0', className)}
      aria-hidden
    >
      <path d="M8 1.5 C8.6 5.6 10.4 7.4 14.5 8 C10.4 8.6 8.6 10.4 8 14.5 C7.4 10.4 5.6 8.6 1.5 8 C5.6 7.4 7.4 5.6 8 1.5Z" />
    </svg>
  );
}

/** "★ Al Pie se viste de Navidad": la línea chica arriba de los títulos. */
export function ChristmasEyebrow({
  children = 'Navidad',
  className,
}: {
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <p className={cn('flex items-center gap-2 text-sm font-semibold text-xmas', className)}>
      <StarMark />
      {children}
    </p>
  );
}

/** Un adorno colgando de su hilo: esfera, tapita y un brillo. */
function Ornament({
  string,
  r,
  tone,
  delay,
  variant = 'ball',
  stringOpacity = 0.5,
}: {
  string: number; // largo del hilo en px
  r: number; // radio de la esfera
  tone: 'xmas' | 'primary';
  delay: string;
  variant?: 'ball' | 'star';
  stringOpacity?: number;
}) {
  const w = r * 2 + 4;
  const h = string + r * 2 + 6;
  const cx = w / 2;
  const cy = string + 3 + r;
  return (
    <svg
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      fill="none"
      className={cn(
        'origin-top motion-safe:animate-sway',
        tone === 'xmas' ? 'text-xmas' : 'text-primary'
      )}
      style={{ animationDelay: delay }}
      aria-hidden
    >
      <line x1={cx} y1={0} x2={cx} y2={string} stroke="currentColor" strokeWidth={1} opacity={stringOpacity} />
      {variant === 'ball' ? (
        <>
          <rect x={cx - 2.5} y={string} width={5} height={3.5} rx={0.8} stroke="currentColor" strokeWidth={1.25} />
          <circle cx={cx} cy={cy} r={r} stroke="currentColor" strokeWidth={1.4} fill="hsl(var(--background))" />
          <path
            d={`M ${cx - r * 0.55} ${cy - r * 0.2} A ${r * 0.6} ${r * 0.6} 0 0 1 ${cx - r * 0.1} ${cy - r * 0.6}`}
            stroke="currentColor"
            strokeWidth={1.1}
            strokeLinecap="round"
          />
        </>
      ) : (
        <path
          transform={`translate(${cx - r} ${string + 2}) scale(${(r * 2) / 16})`}
          d="M8 1.5 C8.6 5.6 10.4 7.4 14.5 8 C10.4 8.6 8.6 10.4 8 14.5 C7.4 10.4 5.6 8.6 1.5 8 C5.6 7.4 7.4 5.6 8 1.5Z"
          stroke="currentColor"
          strokeWidth={1.4 / ((r * 2) / 16)}
          strokeLinejoin="round"
          fill="hsl(var(--background))"
        />
      )}
    </svg>
  );
}

/** Tres adornos colgando del borde superior de la portada. */
export function HangingOrnaments({ className }: { className?: string }) {
  return (
    <div className={cn('pointer-events-none flex items-start gap-3 sm:gap-5', className)} aria-hidden>
      <Ornament string={18} r={7} tone="primary" delay="0s" />
      <Ornament string={44} r={10} tone="xmas" delay="-2s" />
      <Ornament string={26} r={7} tone="primary" delay="-4s" variant="star" />
    </div>
  );
}

/**
 * "Cupos limitados": bloque destacado con título y aclaración. Los últimos
 * días (y el último) se invierte a magenta lleno para que se note el cierre.
 */
export function UrgencyNote({
  urgency,
  className,
}: {
  urgency: { title: string; detail: string; strong: boolean };
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex items-start gap-3 rounded-xl border px-4 py-3',
        urgency.strong
          ? 'border-xmas bg-xmas text-xmas-foreground'
          : 'border-xmas/40 bg-background',
        className
      )}
      role="note"
    >
      <Hourglass
        className={cn('mt-0.5 h-5 w-5 shrink-0', !urgency.strong && 'text-xmas')}
        strokeWidth={1.5}
        aria-hidden
      />
      <div className="min-w-0">
        <p className={cn('font-semibold leading-snug', !urgency.strong && 'text-xmas')}>
          {urgency.title}
        </p>
        <p className={cn('text-sm', urgency.strong ? 'text-white/90' : 'text-muted-foreground')}>
          {urgency.detail}
        </p>
      </div>
    </div>
  );
}

/**
 * Guirnalda: un hilo que cae en curvas suaves con una esferita en cada una,
 * alternando turquesa y magenta. Separa la promo del resto de la página.
 */
export function GarlandDivider({ className }: { className?: string }) {
  return (
    <svg
      className={cn('block h-6 w-full', className)}
      aria-hidden
    >
      <defs>
        <pattern id="xmas-garland" width="96" height="24" patternUnits="userSpaceOnUse">
          <path
            d="M0 3 Q24 17 48 3 Q72 17 96 3"
            fill="none"
            stroke="hsl(var(--foreground) / 0.18)"
            strokeWidth="1"
          />
          <circle cx="24" cy="13.5" r="3" fill="hsl(var(--primary))" />
          <circle cx="72" cy="13.5" r="3" fill="hsl(var(--xmas))" />
        </pattern>
      </defs>
      <rect width="100%" height="24" fill="url(#xmas-garland)" />
    </svg>
  );
}
