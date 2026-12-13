// src/lib/pricing/calc-cart-pricing.ts
import type { CartItem } from '@/types/cart';
import {
  isEligibleFor2x1,
  isEligibleForDiscount,
  isHotSaleActive,
  isEligibleForHotSale,
  isEligibleForCyberWeek,
  isEligibleForCyberGift,
} from '@/config/promotions';
import { isCyberWeekActive } from '@/config/cyberweek';
import {
  christmas,
  giftItemsFor,
  isChristmasActive,
  isEligibleForChristmas,
  packInfo,
  resolveGiftPack,
  type GiftPackId,
} from '@/config/christmas';
import vars from '@/data/data';
import { getCartLineKey } from '@/lib/cart-key';

type Unit = { price: number; key: string };

export function calculateCartPricing(items: CartItem[]) {
  const totalQty = items.reduce((a, it) => a + (it.quantity ?? 0), 0);

  const subtotalList = items.reduce(
    (a, it) => a + (it.product.basePrice ?? 0) * (it.quantity ?? 0),
    0
  );

  // ✅ guardamos breakdown por línea para UI y para aplicar % después
  const lines: Record<
    string,
    {
      listSubtotal: number;
      discount: number; // descuento total (2x1 + % + hotSale)
      total: number; // total final de la línea
      freeUnits: number; // gratis por 2x1 o 3x2
      percentDiscount: number; // descuento por % (solo categorías)
      hotSaleDiscount: number; // descuento por Hot Sale
      cyberDiscount: number; // descuento por el % de la Cyber Week
      giftQty: number; // libretas de regalo que acompañan a la línea
      christmasDiscount: number; // % del pack navideño ("Para mí")
    }
  > = {};

  for (const it of items) {
    const key = getCartLineKey(it);
    const listSubtotal = (it.product.basePrice ?? 0) * (it.quantity ?? 0);
    lines[key] = {
      listSubtotal,
      discount: 0,
      total: listSubtotal,
      freeUnits: 0,
      percentDiscount: 0,
      hotSaleDiscount: 0,
      cyberDiscount: 0,
      giftQty: 0,
      christmasDiscount: 0,
    };
  }

  // =====================
  // 1) PROMO 2x1 (si enabled)
  // =====================
  let promo2x1Discount = 0;

  if (vars.promotions.twoForOne.enabled) {
    const eligibleUnits: Unit[] = [];

    for (const it of items) {
      if (!isEligibleFor2x1(it)) continue;
      const key = getCartLineKey(it);
      const price = it.product.basePrice ?? 0;
      for (let i = 0; i < (it.quantity ?? 0); i++) eligibleUnits.push({ price, key });
    }

    const freeCount = Math.floor(eligibleUnits.length / 2);
    if (freeCount > 0) {
      eligibleUnits.sort((a, b) => a.price - b.price);
      const freeUnits = eligibleUnits.slice(0, freeCount);

      for (const u of freeUnits) {
        promo2x1Discount += u.price;
        lines[u.key].discount += u.price;
        lines[u.key].freeUnits += 1;
      }
    }
  }

  // total tras 2x1 por línea
  for (const k of Object.keys(lines)) {
    lines[k].total = Math.max(0, lines[k].listSubtotal - lines[k].discount);
  }

  // =====================
  // 2) DESCUENTO % (si enabled) SOLO categorías
  //    ✅ se aplica SOBRE el total ya afectado por 2x1 (para no descontar unidades gratis)
  // =====================
  let percentDiscountTotal = 0;

  const discountSettings = vars.promotions.discount;
  const discountPct = discountSettings.enabled ? discountSettings.percentage : 0;
  const rate = discountPct / 100;

  if (discountSettings.enabled && rate > 0) {
    for (const it of items) {
      if (!isEligibleForDiscount(it)) continue;

      const key = getCartLineKey(it);

      const baseAfter2x1 = lines[key].total; // ✅ base correcta
      const d = Math.round(baseAfter2x1 * rate);

      if (d > 0) {
        percentDiscountTotal += d;
        lines[key].percentDiscount += d;
        lines[key].discount += d;
      }
    }

    // recalcular totales tras %
    for (const k of Object.keys(lines)) {
      lines[k].total = Math.max(0, lines[k].listSubtotal - lines[k].discount);
    }
  }

  // =====================
  // 3) HOT SALE % (si activo) — aplica a TODOS los productos
  // =====================
  let hotSaleDiscountTotal = 0;
  const hotSaleSettings = vars.promotions.hotSale;

  if (isHotSaleActive()) {
    const hsRate = hotSaleSettings.percentage / 100;

    for (const it of items) {
      if (!isEligibleForHotSale(it)) continue;
      const key = getCartLineKey(it);
      const baseAfterPrev = lines[key].total;
      const d = Math.round(baseAfterPrev * hsRate);
      if (d > 0) {
        hotSaleDiscountTotal += d;
        lines[key].hotSaleDiscount += d;
        lines[key].discount += d;
      }
    }

    for (const k of Object.keys(lines)) {
      lines[k].total = Math.max(0, lines[k].listSubtotal - lines[k].discount);
    }
  }

  // =====================
  // 4) CYBER WEEK / BLACK FRIDAY (si activa): % OFF, opcional 3x2 (threeForTwo)
  //    y regalo por unidad elegible (giftPerUnit, informativo: no toca totales).
  //    Con 3x2 activo, % y 3x2 NO se acumulan: se calcula el carrito de las dos
  //    formas y se aplica la que más le conviene al cliente. Con threeForTwo
  //    en false, k = 0 y siempre rige el %:
  //    A) 3x2: las unidades se ordenan de mayor a menor valor; las 3·k más
  //       caras forman los tríos y, dentro de ellos, las k más baratas salen
  //       gratis (se pagan siempre las de mayor valor). Las unidades que no
  //       completan un trío llevan el %.
  //    B) % OFF sobre todas las unidades.
  // =====================
  const cyberOn = isCyberWeekActive();
  const cw = vars.promotions.cyberWeek;
  let cyber3x2Discount = 0;
  let cyberPercentTotal = 0;
  let cyber3x2FreeCount = 0;
  let cyberEligibleQty = 0;
  let cyberMode: '3x2' | 'percent' = 'percent';
  const cyberGifts: Array<{ key: string; forProduct: string; model?: string; qty: number }> = [];
  let cyberGiftQty = 0;

  if (cyberOn) {
    for (const it of items) {
      const qty = it.quantity ?? 0;
      if (qty <= 0 || !isEligibleForCyberGift(it)) continue;
      const key = getCartLineKey(it);
      lines[key].giftQty += qty;
      cyberGiftQty += qty;
      cyberGifts.push({ key, forProduct: it.product.name, model: it.selectedModel, qty });
    }

    const units: Unit[] = [];
    for (const it of items) {
      if (!isEligibleForCyberWeek(it)) continue;
      const key = getCartLineKey(it);
      // Base: lo que queda de la unidad tras promos anteriores (hoy, ninguna).
      const qty = it.quantity ?? 0;
      const price = qty > 0 ? lines[key].total / qty : 0;
      for (let i = 0; i < qty; i++) units.push({ price, key });
    }
    cyberEligibleQty = units.length;
    units.sort((a, b) => b.price - a.price);

    const cwRate = cw.percentage / 100;
    /** Suma el % por línea (redondeo por línea, como las demás promos). */
    const percentByLine = (list: Unit[]) => {
      const base: Record<string, number> = {};
      for (const u of list) base[u.key] = (base[u.key] ?? 0) + u.price;
      return Object.fromEntries(
        Object.entries(base).map(([k, v]) => [k, Math.round(v * cwRate)])
      ) as Record<string, number>;
    };
    const sum = (r: Record<string, number>) => Object.values(r).reduce((a, b) => a + b, 0);

    // B) % en todo
    const pctAll = percentByLine(units);
    const savingB = sum(pctAll);

    // A) 3x2 + % en lo que no completa un trío
    const k = cw.threeForTwo ? Math.floor(units.length / 3) : 0;
    const trio = units.slice(0, 3 * k);
    const free = trio.slice(2 * k);
    const pctRest = percentByLine(units.slice(3 * k));
    const savingA = free.reduce((a, u) => a + Math.round(u.price), 0) + sum(pctRest);

    const applyPercent = (r: Record<string, number>) => {
      for (const [key, d] of Object.entries(r)) {
        if (d <= 0) continue;
        cyberPercentTotal += d;
        lines[key].cyberDiscount += d;
        lines[key].discount += d;
      }
    };

    if (k > 0 && savingA >= savingB) {
      cyberMode = '3x2';
      cyber3x2FreeCount = k;
      for (const u of free) {
        const d = Math.round(u.price);
        cyber3x2Discount += d;
        lines[u.key].discount += d;
        lines[u.key].freeUnits += 1;
      }
      applyPercent(pctRest);
    } else {
      applyPercent(pctAll);
    }

    for (const key of Object.keys(lines)) {
      lines[key].total = Math.max(0, lines[key].listSubtotal - lines[key].discount);
    }
  }

  // =====================
  // 5) NAVIDAD (si activa): cada agenda lleva su pack. "Para regalar" (caja
  //    premium) va a precio de lista; "Para mí" (bolsa) lleva el % del pack.
  //    Los regalos (anotador + libreta) y el empaque son informativos: no
  //    tocan el total.
  // =====================
  const xmasOn = isChristmasActive();
  let christmasPercentTotal = 0;
  const christmasLines: Array<{
    key: string;
    forProduct: string;
    model?: string;
    qty: number;
    pack: GiftPackId;
    packaging: string;
    items: string[];
    giftValue: number; // valor regular de los regalos de la línea
  }> = [];
  const packQty: Record<GiftPackId, number> = { premium: 0, simple: 0 };

  if (xmasOn) {
    for (const it of items) {
      const qty = it.quantity ?? 0;
      if (qty <= 0 || !isEligibleForChristmas(it)) continue;
      const key = getCartLineKey(it);
      const pack = resolveGiftPack(it.selectedGiftPack);
      const info = packInfo(pack);
      const d = Math.round(lines[key].total * (info.percentage / 100));
      if (d > 0) {
        christmasPercentTotal += d;
        lines[key].christmasDiscount += d;
        lines[key].discount += d;
        lines[key].total = Math.max(0, lines[key].listSubtotal - lines[key].discount);
      }
      const gifts = giftItemsFor(it.product.id);
      lines[key].giftQty += qty;
      packQty[pack] += qty;
      christmasLines.push({
        key,
        forProduct: it.product.name,
        model: it.selectedModel,
        qty,
        pack,
        packaging: info.packaging,
        items: gifts.map((g) => g.name),
        giftValue: gifts.reduce((a, g) => a + g.value, 0) * qty,
      });
    }
  }

  const total = Math.max(
    0,
    subtotalList -
      promo2x1Discount -
      percentDiscountTotal -
      hotSaleDiscountTotal -
      cyber3x2Discount -
      cyberPercentTotal -
      christmasPercentTotal
  );

  return {
    subtotalList,
    totalQty,
    total,
    lines,
    promo: vars.promotions.twoForOne.enabled
      ? { label: 'Promo 2x1', amount: promo2x1Discount }
      : null,
    percent: vars.promotions.discount.enabled
      ? {
          label: `Descuento del ${discountSettings.percentage}% en la unidad`,
          amount: percentDiscountTotal,
        }
      : null,
    hotSale: isHotSaleActive()
      ? {
          label: `${hotSaleSettings.label} ${hotSaleSettings.percentage}% OFF`,
          amount: hotSaleDiscountTotal,
        }
      : null,
    cyber3x2:
      cyberOn && cw.threeForTwo ? { label: `3x2 ${cw.name}`, amount: cyber3x2Discount } : null,
    cyberPercent: cyberOn
      ? { label: `${cw.name} ${cw.percentage}% OFF`, amount: cyberPercentTotal }
      : null,
    christmasPercent: xmasOn
      ? {
          label: `${christmas.packs.simple.label} (${christmas.packs.simple.percentage}% off)`,
          amount: christmasPercentTotal,
        }
      : null,
    /** Navidad: regalos y empaque por línea (no cambian el total). */
    christmas: xmasOn
      ? {
          lines: christmasLines,
          agendaQty: packQty.premium + packQty.simple,
          packQty,
          giftValue: christmasLines.reduce((a, l) => a + l.giftValue, 0),
          savings: christmasPercentTotal,
        }
      : null,
    /** Datos para el aviso "sumá 1 más y te llevás 3x2" del carrito. */
    cyber: cyberOn
      ? {
          eligibleQty: cyberEligibleQty,
          freeCount: cyber3x2FreeCount,
          /** Cuál se aplicó: '3x2' (más 15% en lo que no completa un trío) o 'percent'. */
          mode: cyberMode,
          gift: cw.gift,
          savings: cyber3x2Discount + cyberPercentTotal,
          /** Regalos por unidad (uno por ítem elegible, diseño combinado con el producto). */
          gifts: cyberGifts,
          giftQty: cyberGiftQty,
          giftValue: cyberGiftQty * (cw.giftPerUnit?.value ?? 0),
          giftLabel: cw.giftPerUnit?.label ?? '',
        }
      : null,
  };
}
