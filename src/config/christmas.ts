// src/config/christmas.ts
//
// Promo Navidad (vars.promotions.christmas). Cada agenda viene con anotador A5
// + libreta A6 en composé de regalo, y el cliente elige el empaque:
//   · "Para regalar": caja premium navideña, al precio de lista.
//   · "Para mí": bolsa con tarjeta De/Para, con 10% OFF.
// Arranca sola en `startDate` y va hasta agotar stock; el `endDate` (22/12)
// se dejan de tomar pedidos y se apaga sola.
// Cuando se terminan las cajas, `premiumBoxAvailable: false` en data.ts.
//
// Vista previa: `VITE_PROMO_NOW=2026-12-22T10:00:00-03:00` (mismo reloj que
// la Cyber Week, ver cyberweek.ts).
import vars, { type GiftPackId } from '@/data/data';
import { catalog } from '@/data/products';
import { promoNow } from '@/config/cyberweek';

export type { GiftPackId };

const cfg = vars.promotions.christmas;
export const christmas = cfg;

const AR = '-03:00';
const dayStart = (d: string) => new Date(`${d}T00:00:00${AR}`);
const dayEnd = (d: string) => new Date(`${d}T23:59:59${AR}`);

export const isChristmasActive = (now: Date = promoNow()): boolean =>
  cfg.enabled && now >= dayStart(cfg.startDate) && now <= dayEnd(cfg.endDate);

/** Días que quedan contando hoy (el último día devuelve 1), en hora AR. */
export const christmasDaysLeft = (now: Date = promoNow()): number => {
  const day = (d: Date) => Math.floor((d.getTime() - 3 * 3_600_000) / 86_400_000);
  return day(dayEnd(cfg.endDate)) - day(now) + 1;
};

/**
 * Urgencia honesta: los cupos son reales (producción semanal) y el cierre
 * también (después del 22/12 no se toman más pedidos). Nunca un contador inventado.
 *  · title: lo que se resalta ("Cupos limitados", "Quedan 2 días", "Último día").
 *  · detail: la aclaración, en una línea.
 *  · bar: versión de una línea para la barra superior.
 */
export const christmasUrgency = (
  now: Date = promoNow()
): { title: string; detail: string; bar: string; strong: boolean } => {
  const left = christmasDaysLeft(now);
  if (left <= 1)
    return {
      title: 'Último día: solo hoy, hasta las 23:59',
      detail: 'Hoy cerramos los pedidos de Navidad, o antes si se agota el stock.',
      bar: 'Último día: solo hoy, hasta las 23:59',
      strong: true,
    };
  if (left <= 3)
    return {
      title: `Quedan ${left} días`,
      detail: `Tomamos pedidos hasta ${cfg.endLabel} o hasta agotar stock.`,
      bar: `Quedan ${left} días · Cupos limitados`,
      strong: true,
    };
  return {
    title: 'Cupos limitados',
    detail: `Tomamos pedidos hasta ${cfg.endLabel} o hasta agotar stock.`,
    bar: `Cupos limitados · Pedidos hasta ${cfg.endLabel} o hasta agotar stock`,
    strong: false,
  };
};

const norm = (c?: string) => (c ?? '').trim().toLowerCase();
const slugOf = (id?: string) => catalog.find((p) => p.id === id)?.slug ?? '';

type EligibilityInput = { product: { id?: string; category: string } };

/** ¿El producto lleva la promo? (agendas, fuera de `excludeFromPromos`). */
export const isEligibleForChristmas = (
  item: EligibilityInput,
  now: Date = promoNow()
): boolean => {
  if (!isChristmasActive(now)) return false;
  if (!cfg.eligibleCategories.map(norm).includes(norm(item.product.category))) return false;
  const p = catalog.find((x) => x.id === item.product.id);
  return !p?.excludeFromPromos;
};

/** Pack por defecto: la caja, salvo que se hayan agotado. */
export const defaultGiftPack = (): GiftPackId =>
  cfg.premiumBoxAvailable ? 'premium' : 'simple';

/** Pack efectivo de una línea (si eligió caja y se agotaron, pasa a bolsa). */
export const resolveGiftPack = (pack?: GiftPackId): GiftPackId =>
  pack === 'premium' && !cfg.premiumBoxAvailable ? 'simple' : (pack ?? defaultGiftPack());

export const packInfo = (pack?: GiftPackId) => cfg.packs[resolveGiftPack(pack)];

/** % off del pack ("Para mí" = 10). */
export const packPercentage = (pack?: GiftPackId): number => packInfo(pack).percentage;

/** Regalos que lleva un producto (`skipForSlugs` permite excluir alguno). */
export const giftItemsFor = (productId?: string) => {
  const slug = slugOf(productId);
  return cfg.giftItems.filter((g) => !g.skipForSlugs?.includes(slug));
};

/** Miniatura del regalo para la card: todos juntos, o el único que lleva. */
export const giftThumbFor = (productId?: string): string => {
  const gifts = giftItemsFor(productId);
  return gifts.length === 1 ? gifts[0].image : cfg.giftsImage;
};

/** Valor regular de los regalos de una unidad. */
export const giftValueFor = (productId?: string): number =>
  giftItemsFor(productId).reduce((a, g) => a + g.value, 0);

/** "Anotador A5 + Libreta A6" / "Libreta A6" (mensaje de WhatsApp). */
export const giftNamesFor = (productId?: string): string =>
  giftItemsFor(productId)
    .map((g) => g.name)
    .join(' + ');

/** "anotador A5 y libreta A6" / "libreta A6" (para frases). */
export const giftListFor = (productId?: string): string => {
  const names = giftItemsFor(productId).map((g) => g.name.replace(/^\w/, (c) => c.toLowerCase()));
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} y ${names.at(-1)}` : (names[0] ?? '');
};

/** Texto corto: "anotador y libreta de regalo" / "libreta de regalo". */
export const giftChipFor = (productId?: string): string => {
  const names = giftItemsFor(productId).map((g) => g.name.split(' ')[0].toLowerCase());
  return `${names.length > 1 ? `${names.slice(0, -1).join(', ')} y ${names.at(-1)}` : names[0]} de regalo`;
};

/** Precio con el % del pack, redondeado como el motor (por línea). */
export const priceWithPack = (listUnit: number, pack?: GiftPackId): number =>
  listUnit - Math.round(listUnit * (packPercentage(pack) / 100));

export const PACK_IDS: GiftPackId[] = ['premium', 'simple'];
