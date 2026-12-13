// src/components/christmas/ChristmasCart.tsx
//
// Carrito y checkout durante la Navidad:
//  · ChristmasLineExtras: debajo de cada agenda, los regalos con su valor, el
//    empaque y, en el carrito, el cambio "Para regalar / Para mí" sin volver
//    a la ficha.
//  · ChristmasCartNudge: arriba del carrito, cuánto vale lo que se lleva de
//    regalo y la fecha de corte de entrega.
import { Link } from 'react-router-dom';
import { Gift } from 'lucide-react';
import { formatARS } from '@/lib/currency';
import { cn } from '@/lib/utils';
import {
  christmas,
  giftItemsFor,
  giftListFor,
  PACK_IDS,
  resolveGiftPack,
  type GiftPackId,
} from '@/config/christmas';
import { useChristmasClock } from './useChristmasClock';
import { ChristmasEyebrow, UrgencyNote } from './ChristmasDecor';

export function ChristmasLineExtras({
  productId,
  qty,
  pack,
  onChangePack,
  className,
}: {
  productId: string;
  qty: number;
  pack?: GiftPackId;
  /** Sólo en el carrito: permite cambiar el empaque. */
  onChangePack?: (pack: GiftPackId) => void;
  className?: string;
}) {
  const current = resolveGiftPack(pack);
  const info = christmas.packs[current];
  const gifts = giftItemsFor(productId);
  const list = giftListFor(productId);
  const value = gifts.reduce((a, g) => a + g.value, 0) * qty;

  return (
    <div className={cn('space-y-2 text-sm', className)}>
      <div className="flex items-start gap-2.5">
        <Gift className="mt-0.5 h-4 w-4 shrink-0 text-xmas" strokeWidth={1.5} aria-hidden />
        <div className="min-w-0 flex-1">
          <p>
            De regalo: {qty > 1 ? `${qty}× ` : ''}
            {list} a juego
          </p>
          <p className="text-xs text-muted-foreground">
            Valor <span className="line-through">{formatARS(value)}</span> · {info.packaging}
            {info.percentage > 0 ? ` · ${info.percentage}% off aplicado` : ''}
          </p>
        </div>
      </div>

      {onChangePack && (
        <div
          role="radiogroup"
          aria-label="Empaque"
          className="grid w-full max-w-xs grid-cols-2 rounded-lg border p-0.5 text-xs"
        >
          {PACK_IDS.map((id) => {
            const p = christmas.packs[id];
            const disabled = id === 'premium' && !christmas.premiumBoxAvailable;
            const selected = current === id;
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={selected}
                disabled={disabled}
                onClick={() => !selected && onChangePack(id)}
                className={cn(
                  'whitespace-nowrap rounded-md px-2 py-1.5 font-medium transition-colors',
                  selected ? 'bg-foreground text-background' : 'text-muted-foreground hover:text-foreground',
                  disabled && 'cursor-not-allowed opacity-50'
                )}
              >
                {p.label}
                {p.percentage > 0 && <span className="ml-1 opacity-70">−{p.percentage}%</span>}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

type Summary = {
  agendaQty: number;
  giftValue: number;
  savings: number;
  packQty: Record<GiftPackId, number>;
};

export function ChristmasCartNudge({
  xmas,
  compact = false,
  className,
}: {
  xmas: Summary;
  compact?: boolean;
  className?: string;
}) {
  const clock = useChristmasClock();

  return (
    <div className={cn('rounded-2xl bg-xmas-soft px-5 py-4', className)}>
      <ChristmasEyebrow />

      {xmas.agendaQty > 0 ? (
        <>
          <p className="mt-2 font-semibold">
            Te llevás {formatARS(xmas.giftValue)} en regalos
          </p>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Cada agenda va con su anotador y su libreta a juego. Elegimos diseños que combinen; si
            tenés alguna preferencia, contanos en las notas del pedido.
          </p>
        </>
      ) : (
        <p className="mt-2 text-sm">
          Sumá una agenda y te regalamos anotador y libreta a juego.{' '}
          {!compact && (
            <Link
              to="/catalogo?cat=navidad"
              className="font-medium underline underline-offset-4"
            >
              Ver agendas
            </Link>
          )}
        </p>
      )}

      <UrgencyNote urgency={clock.urgency} className="mt-3" />
    </div>
  );
}
