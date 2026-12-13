// src/components/christmas/ChristmasTopBar.tsx
//
// Franja arriba de todas las páginas durante la Navidad: el beneficio en una
// línea y la urgencia real: cupos limitados y cierre de pedidos el 22/12.
// No es sticky, se cierra por la sesión y no aparece en el checkout.
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Hourglass, X } from 'lucide-react';
import { christmas } from '@/config/christmas';
import { useChristmasClock } from './useChristmasClock';
import { StarMark } from './ChristmasDecor';

const readDismissed = () => {
  try {
    return window.sessionStorage.getItem(christmas.barStorageKey) === '1';
  } catch {
    return false;
  }
};

export function ChristmasTopBar() {
  const { pathname } = useLocation();
  const [dismissed, setDismissed] = useState(readDismissed);
  const clock = useChristmasClock();

  if (!clock.active || dismissed || pathname.startsWith('/checkout')) return null;

  const dismiss = () => {
    setDismissed(true);
    try {
      window.sessionStorage.setItem(christmas.barStorageKey, '1');
    } catch {
      /* sin storage: se cierra sólo en esta vista */
    }
  };

  return (
    <div className="bg-xmas text-xmas-foreground text-xs sm:text-sm">
      <div className="container px-4 py-2 flex items-center gap-3">
        <Link
          to="/catalogo?cat=navidad"
          className="flex-1 min-w-0 text-center leading-snug truncate sm:whitespace-normal"
        >
          <StarMark className="mr-1.5 inline-block -mt-0.5" />
          <span className="font-semibold">Navidad</span>
          <span className="mx-2 opacity-60" aria-hidden>
            ·
          </span>
          <span className="hidden sm:inline">
            Tu agenda con anotador y libreta de regalo, en caja premium para el arbolito
            <span className="mx-2 opacity-60" aria-hidden>
              ·
            </span>
          </span>
          <span className="inline-flex items-center gap-1 font-semibold">
            <Hourglass className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden />
            <span className="sm:hidden">{clock.urgency.title}</span>
            <span className="hidden sm:inline">{clock.urgency.bar}</span>
          </span>
        </Link>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Cerrar aviso de Navidad"
          className="shrink-0 rounded p-1 hover:bg-white/15"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
