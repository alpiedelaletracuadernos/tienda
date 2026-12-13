// src/hooks/use-cart.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CartItem } from '@/types/cart';
import { calculateCartPricing } from '@/lib/pricing/calc-cart-pricing';
import { getCartLineKey } from '@/lib/cart-key';
import { products } from '@/data/products';
import { isPurchasable } from '@/lib/availability';
import { personalizationSurchargeFor } from '@/lib/pricing/personalization';
import { listPriceFor } from '@/lib/pricing/kit';
import { modeloRenumerado } from '@/data/options';
import { isEligibleForChristmas, resolveGiftPack, type GiftPackId } from '@/config/christmas';

/**
 * Navidad: las agendas llevan siempre un pack (caja o bolsa); el resto, ninguno.
 * Si la promo terminó, se saca; si se agotaron las cajas, pasa a bolsa.
 */
const withGiftPack = (it: CartItem): CartItem => {
  const pack = isEligibleForChristmas(it) ? resolveGiftPack(it.selectedGiftPack) : undefined;
  return pack === it.selectedGiftPack ? it : { ...it, selectedGiftPack: pack };
};

/** Junta las líneas que quedaron con la misma identidad (p. ej. al cambiar de pack). */
const mergeSameLines = (items: CartItem[]): CartItem[] => {
  const out: CartItem[] = [];
  for (const it of items) {
    const key = getCartLineKey(it);
    const prev = out.find((x) => getCartLineKey(x) === key);
    if (prev) prev.quantity += it.quantity;
    else out.push({ ...it });
  }
  return out;
};

/**
 * Alinea un carrito guardado con el catálogo vigente: saca los productos que
 * ya no existen o no se pueden comprar ("Próximamente") y re-sincroniza
 * nombre y precio de lista (base + recargo si es personalizado), así un
 * carrito armado antes de un cambio de precios no queda con valores viejos.
 * También pasa los diseños 2027 de la numeración vieja (66–81) a la nueva.
 */
const reconcileWithCatalog = (items: CartItem[]): CartItem[] =>
  mergeSameLines(items.flatMap((it) => {
    const current = products.find((p) => p.id === it?.product?.id);
    if (!current || !isPurchasable(current)) return [];
    // Precio según la versión elegida (kit semanal / diaria) + recargo.
    const unit =
      listPriceFor(current, it.selectedInterior) +
      (it.isCustom ? personalizationSurchargeFor(current) : 0);
    return [
      {
        ...it,
        selectedModel: it.selectedModel && (modeloRenumerado[it.selectedModel] ?? it.selectedModel),
        product: {
          ...it.product,
          name: current.name,
          category: current.category,
          images: current.images,
          basePrice: unit,
        },
        price: unit,
      },
    ].map(withGiftPack);
  }));

interface CartStore {
  items: CartItem[];

  addItem: (item: CartItem) => void;
  removeItem: (key: string) => void;
  updateQuantity: (key: string, quantity: number) => void;
  /** Navidad: cambia el empaque de una línea (si coincide con otra, se juntan). */
  setGiftPack: (key: string, pack: GiftPackId) => void;
  clearCart: () => void;

  // derived
  getTotalQty: () => number;
  getSubtotalList: () => number;
  getPromoDiscount: () => number;
  getTotalPrice: () => number; // total final (con promo si está activa)
  getPricing: () => ReturnType<typeof calculateCartPricing>;
}

export const useCart = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (newItem) =>
        set((state) => {
          const normalizedItem: CartItem = withGiftPack({
            ...newItem,
            price: newItem.product?.basePrice ?? newItem.price,
          });

          const newKey = getCartLineKey(normalizedItem);
          const idx = state.items.findIndex((item) => getCartLineKey(item) === newKey);

          if (idx > -1) {
            const updated = [...state.items];
            updated[idx].quantity += normalizedItem.quantity;
            updated[idx].price = normalizedItem.product.basePrice;
            return { items: updated };
          }

          return { items: [...state.items, normalizedItem] };
        }),

      removeItem: (key) =>
        set((state) => ({
          items: state.items.filter((item) => getCartLineKey(item) !== key),
        })),

      updateQuantity: (key, quantity) =>
        set((state) => ({
          items: state.items.map((item) =>
            getCartLineKey(item) === key
              ? { ...item, quantity: Math.max(1, quantity), price: item.product.basePrice }
              : item
          ),
        })),

      setGiftPack: (key, pack) =>
        set((state) => ({
          items: mergeSameLines(
            state.items.map((item) =>
              getCartLineKey(item) === key ? withGiftPack({ ...item, selectedGiftPack: pack }) : item
            )
          ),
        })),

      clearCart: () => set({ items: [] }),

      getTotalQty: () => get().items.reduce((a, it) => a + it.quantity, 0),

      getSubtotalList: () =>
        get().items.reduce((a, it) => a + it.product.basePrice * it.quantity, 0),

      getPricing: () => calculateCartPricing(get().items),

      getPromoDiscount: () => get().getPricing().promo?.amount ?? 0,

      getTotalPrice: () => get().getPricing().total,
    }),
    {
      // ⚠️ `name` es la CLAVE de localStorage, no un número de versión: al
      // cambiarla de 'cart:v3' a 'cart:v4', zustand deja de leer los datos
      // viejos y `migrate` NO corre para carritos guardados con la clave
      // anterior — esos carritos arrancan vacíos. Es intencional: los ítems
      // v3 no tienen selectedModel/isCustom, así que fusionarlos bajo la
      // clave de identidad nueva produciría líneas con el diseño equivocado.
      // Si en el futuro hace falta migrar de verdad, dejá `name` fijo y
      // subí sólo `version` (que es lo que dispara `migrate`).
      name: 'cart:v4',
      version: 4,
      // Corre en cada carga (a diferencia de `migrate`, que sólo corre al
      // subir `version`).
      merge: (persisted, current) => {
        const items = (persisted as { items?: CartItem[] } | undefined)?.items;
        return {
          ...current,
          items: Array.isArray(items) ? reconcileWithCatalog(items) : current.items,
        };
      },
      migrate: (persistedState: unknown) => {
        const state = persistedState as { items?: CartItem[] } | undefined;
        if (state?.items && Array.isArray(state.items)) {
          state.items = state.items.map((it: CartItem) => {
            if (it?.product?.basePrice && it.price !== it.product.basePrice) {
              return { ...it, price: it.product.basePrice };
            }
            return it;
          });
        }
        return state;
      },
    }
  )
);

// selectores finos (opcional)
export const cartSelectors = {
  items: (s: CartStore) => s.items,
  count: (s: CartStore) => s.getTotalQty(),
  subtotalList: (s: CartStore) => s.getSubtotalList(),
  promoDiscount: (s: CartStore) => s.getPromoDiscount(),
  total: (s: CartStore) => s.getTotalPrice(),
};
