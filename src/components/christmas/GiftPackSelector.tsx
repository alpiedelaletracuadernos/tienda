// src/components/christmas/GiftPackSelector.tsx
//
// Primer paso de la ficha de una agenda durante la Navidad:
// "¿Es para regalar o para vos?". Dos tarjetas con la foto real del empaque:
//   · Para regalar → caja premium, precio de lista (default).
//   · Para mí      → bolsa con tarjeta De/Para, con % off.
// Las dos llevan los mismos regalos (anotador + libreta en composé).
// Si se agotaron las cajas (flag en data.ts), "Para regalar" queda deshabilitada.
import { Gift } from 'lucide-react';
import { formatARS } from '@/lib/currency';
import { cn } from '@/lib/utils';
import {
  christmas,
  giftListFor,
  giftValueFor,
  PACK_IDS,
  priceWithPack,
  type GiftPackId,
} from '@/config/christmas';
import { useChristmasClock } from './useChristmasClock';
import { UrgencyNote } from './ChristmasDecor';

type Props = {
  productId: string;
  /** Precio de lista por unidad (con el recargo de personalización si aplica). */
  listUnit: number;
  value: GiftPackId;
  onChange: (pack: GiftPackId) => void;
  /** Modelo elegido ('5', 'a confirmar' o undefined si no usa modelos). */
  modelLabel?: string;
};

export function GiftPackSelector({ productId, listUnit, value, onChange, modelLabel }: Props) {
  const clock = useChristmasClock();
  const hasModel = !!modelLabel && modelLabel !== 'a confirmar';

  return (
    <div className="space-y-4">
      <div
        role="radiogroup"
        aria-label="¿Es para regalar o para vos?"
        className="grid grid-cols-2 gap-3"
      >
        {PACK_IDS.map((id) => {
          const pack = christmas.packs[id];
          const disabled = id === 'premium' && !christmas.premiumBoxAvailable;
          const selected = value === id && !disabled;
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={selected}
              disabled={disabled}
              onClick={() => onChange(id)}
              className={cn(
                'group flex flex-col overflow-hidden rounded-xl border bg-card text-left transition-colors',
                'focus:outline-none focus-visible:ring-2 focus-visible:ring-xmas focus-visible:ring-offset-2',
                selected ? 'border-xmas ring-1 ring-xmas' : 'border-border hover:border-foreground/30',
                disabled && 'cursor-not-allowed opacity-50'
              )}
            >
              <img
                src={pack.image}
                alt={pack.packaging}
                loading="lazy"
                decoding="async"
                className="aspect-[4/3] w-full object-cover"
              />
              <span className="flex flex-1 flex-col p-3">
                <span className="flex items-center justify-between gap-2">
                  <span className="text-sm sm:text-base font-semibold">{pack.label}</span>
                  {/* Indicador de selección: círculo de línea, relleno al elegir */}
                  <span
                    className={cn(
                      'flex h-4 w-4 shrink-0 items-center justify-center rounded-full border',
                      selected ? 'border-xmas' : 'border-foreground/30'
                    )}
                    aria-hidden
                  >
                    {selected && <span className="h-2 w-2 rounded-full bg-xmas" />}
                  </span>
                </span>
                <span className="mt-1 flex flex-wrap items-baseline gap-x-2">
                  <span className="text-lg font-bold tabular-nums">
                    {formatARS(priceWithPack(listUnit, id))}
                  </span>
                  {pack.percentage > 0 && (
                    <span className="text-xs text-muted-foreground">
                      <span className="line-through">{formatARS(listUnit)}</span>
                      <span className="ml-1.5 font-medium text-xmas">{pack.percentage}% off</span>
                    </span>
                  )}
                </span>
                <span className="mt-1 text-xs leading-snug text-muted-foreground">
                  {disabled ? 'Cajas agotadas' : pack.note}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Lo que llevan las dos opciones */}
      <div className="flex items-start gap-3 border-t pt-4 text-sm">
        <Gift className="mt-0.5 h-5 w-5 shrink-0 text-xmas" strokeWidth={1.5} aria-hidden />
        <div>
          <p>
            Las dos incluyen <span className="font-semibold">{giftListFor(productId)}</span> a
            juego, de regalo.
          </p>
          <p className="mt-0.5 text-muted-foreground">
            Valor {formatARS(giftValueFor(productId))} ·{' '}
            {hasModel ? `diseño combinado con tu Modelo ${modelLabel}` : 'diseño combinado con tu agenda'}
          </p>
        </div>
      </div>

      <UrgencyNote urgency={clock.urgency} />
    </div>
  );
}
