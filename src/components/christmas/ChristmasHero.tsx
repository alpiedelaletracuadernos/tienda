// src/components/christmas/ChristmasHero.tsx
//
// Portada durante la Navidad, en el orden en que se cuenta el regalo:
//   1. Qué es (título).
//   2. Así llega: las fotos reales del pack (caja, lo que trae, bolsa).
//   3. Qué trae y cuánto vale, el precio, el botón y la fecha de entrega.
// Ambientación: adornos de línea colgando del borde y una guirnalda que cierra
// la sección. Sin emojis ni pastillas: el valor se lee en la lista, como un ticket.
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { getProductBySlug } from '@/data/products';
import vars from '@/data/data';
import { formatARS } from '@/lib/currency';
import { cn } from '@/lib/utils';
import { christmas, giftItemsFor, priceWithPack } from '@/config/christmas';
import { useChristmasClock } from './useChristmasClock';
import { ChristmasEyebrow, GarlandDivider, HangingOrnaments, UrgencyNote } from './ChristmasDecor';

const EXAMPLE_SLUG = 'agenda-semanal-a5';

export function ChristmasHero() {
  const clock = useChristmasClock();
  const agenda = getProductBySlug(EXAMPLE_SLUG);
  const { premium, simple } = christmas.packs;
  const boxOk = christmas.premiumBoxAvailable;
  const gifts = agenda ? giftItemsFor(agenda.id) : [];
  const price = agenda ? (boxOk ? agenda.basePrice : priceWithPack(agenda.basePrice, 'simple')) : 0;

  const photos = [
    ...(boxOk
      ? [
          {
            src: premium.image,
            alt: 'Caja premium navideña con moño y stickers',
            title: premium.label,
            text: 'En caja premium, lista para el arbolito.',
          },
        ]
      : []),
    {
      src: 'assets/navidad/trio.webp',
      alt: 'Agenda, anotador A5 y libreta A6 con el mismo diseño floral',
      title: 'Todo combina',
      text: 'El anotador y la libreta siguen el diseño de tu agenda.',
    },
    {
      src: simple.image,
      alt: 'Bolsa transparente con tarjeta De/Para',
      title: simple.label,
      text: `En bolsa con tarjeta De/Para, con ${simple.percentage}% off.`,
    },
  ];

  return (
    <section
      className="relative overflow-hidden bg-xmas-soft"
      aria-label="Promo Navidad: agenda con regalos"
    >
      <HangingOrnaments className="absolute right-4 top-0 sm:right-10 md:right-16" />

      <div className="container px-4 pt-8 pb-10 md:pt-14 md:pb-14">
        {/* 1. Qué es */}
        <div className="max-w-2xl pr-24 sm:pr-0">
          <ChristmasEyebrow>Al Pie se viste de Navidad</ChristmasEyebrow>
          <h1 className="mt-3 text-4xl sm:text-5xl font-bold leading-[1.05] text-foreground">
            Regalá una agenda que ya viene con todo
          </h1>
        </div>
        <p className="mt-4 max-w-2xl text-base sm:text-lg text-muted-foreground">
          Cada agenda trae un anotador y una libreta que combinan con su diseño
          {boxOk ? ', en una caja premium lista para el arbolito' : ''}. Al precio de la agenda
          sola.
        </p>

        {/* 2. Así llega */}
        <h2 className="mt-8 text-lg font-semibold">Así llega tu regalo</h2>
        <div className="mt-3 -mr-4 flex gap-3 overflow-x-auto snap-x snap-mandatory pr-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mr-0 md:grid md:grid-cols-3 md:gap-5 md:overflow-visible md:pr-0">
          {photos.map((p, i) => (
            <figure key={p.src} className="w-[72%] shrink-0 snap-start sm:w-[45%] md:w-auto">
              <img
                src={p.src}
                alt={p.alt}
                width={800}
                height={1000}
                loading={i === 0 ? 'eager' : 'lazy'}
                decoding="async"
                className="aspect-[4/5] w-full rounded-2xl object-cover md:aspect-square"
              />
              <figcaption className="mt-2.5">
                <p className="text-sm font-semibold">{p.title}</p>
                <p className="text-sm text-muted-foreground">{p.text}</p>
              </figcaption>
            </figure>
          ))}
        </div>

        {/* 3. Qué trae, precio y botón */}
        {agenda && (
          <div className="mt-10 grid gap-6 md:grid-cols-2 md:items-end md:gap-12">
            <div>
              <h2 className="text-lg font-semibold">Qué trae</h2>
              <dl className="mt-3 divide-y divide-foreground/10 border-y border-foreground/10 text-sm">
                <div className="flex justify-between gap-4 py-2.5">
                  <dt>{agenda.name}</dt>
                  <dd className="tabular-nums">{formatARS(agenda.basePrice)}</dd>
                </div>
                {gifts.map((g) => (
                  <div key={g.name} className="flex justify-between gap-4 py-2.5">
                    <dt>{g.name} a juego</dt>
                    <dd className="tabular-nums text-muted-foreground">
                      <span className="line-through">{formatARS(g.value)}</span>
                      <span className="ml-2 text-xmas">de regalo</span>
                    </dd>
                  </div>
                ))}
                {boxOk && (
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt>{premium.packaging}</dt>
                    <dd className="text-xmas">de regalo</dd>
                  </div>
                )}
              </dl>
            </div>

            <div>
              <div className="flex items-baseline justify-between gap-4 md:justify-start">
                <span className="text-sm text-muted-foreground">Todo por</span>
                <span className="text-4xl font-bold tabular-nums leading-none">
                  {formatARS(price)}
                </span>
              </div>
              {boxOk && (
                <p className="mt-2 text-right text-sm text-muted-foreground md:text-left">
                  ¿Es para vos? Sin la caja,{' '}
                  <span className="font-semibold text-foreground">
                    {formatARS(priceWithPack(agenda.basePrice, 'simple'))}
                  </span>{' '}
                  ({simple.percentage}% off)
                </p>
              )}
              {vars.cuentaDni?.enabled && (
                <p className="mt-1 text-right text-xs text-muted-foreground md:text-left">
                  {vars.cuentaDni.label}: {vars.cuentaDni.benefit} {vars.cuentaDni.days}
                </p>
              )}

              <UrgencyNote urgency={clock.urgency} className="mt-5" />
              <Button
                asChild
                size="lg"
                className="mt-3 w-full px-8 text-base bg-xmas text-xmas-foreground hover:bg-xmas/90 sm:w-auto"
              >
                <Link to="/catalogo?cat=navidad">Elegí tu agenda</Link>
              </Button>
            </div>
          </div>
        )}
      </div>

      <GarlandDivider className="text-foreground" />
    </section>
  );
}
