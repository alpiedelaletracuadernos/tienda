// src/data/data.ts
// Objeto de variables globales para la aplicación
import type { InteriorType } from '@/types/product';

/** Empaque navideño que elige el cliente: caja premium o bolsa (con % OFF). */
export type GiftPackId = 'premium' | 'simple';

export interface AppVars {
    appName: string;
    phoneNumber: string; // número de teléfono principal (formato E.164 recomendado)
    email?: string;
    address?: string;
    locale: string;
    apiBaseUrl: string;
    siteUrl: string; // URL pública de la tienda, con barra final
    supportHours?: string;
    social?: {
        facebook?: string;
        instagram?: string;
        twitter?: string;
        whatsapp?: string;
    };
    maxUploadSizeBytes?: number;
    dateFormat?: string;
    personalizationSurcharge: number; // Recargo por personalizar producto
    shippingNote: string; // aclaración del costo de envío (carrito, checkout, WhatsApp)
    /** Plazo de entrega de toda la tienda (fichas, portada, gracias). */
    delivery: {
        time: string;      // '5 días hábiles'
        stockNote: string; // aclaración de stock
        text: string;      // frase completa
    };
    /** Beneficio por pagar con Cuenta DNI (precio, checkout y WhatsApp). */
    cuentaDni: {
        enabled: boolean;
        label: string;   // 'Cuenta DNI'
        benefit: string; // '20% de reintegro'
        days: string;    // 'de lunes a viernes'
        howTo: string;   // cómo se paga
    };
    promotions: {
        discount: {
            enabled: boolean;
            percentage: number;
            applyToPersonalized: boolean;
            eligibleCategories: string[];
        };
        twoForOne: {
            enabled: boolean;
            applyToPersonalized: boolean;
            eligibleCategories: string[];
        };
        hotSale: {
            enabled: boolean;
            percentage: number;
            applyToPersonalized: boolean;
            startDate: string;   // 'YYYY-MM-DD'
            endDate: string;     // 'YYYY-MM-DD' (inclusive)
            label: string;
            storageKey: string;  // clave localStorage para cooldown del modal
        };
        /**
         * Config de la campaña reutilizable (motor "Cyber Week"). Hoy: Black Friday
         * APL, % OFF + una libreta de regalo por producto elegible. Opcional 3x2
         * (no se suma al %: se aplica el que más le conviene al cliente). Se prende
         * y apaga sola por fecha (hora de Argentina); `enabled: false` la apaga.
         */
        cyberWeek: {
            enabled: boolean;
            name: string;            // 'Cyber Week APL'
            badge: string;           // etiqueta corta (barra, cards)
            startDate: string;       // 'YYYY-MM-DD' (desde las 00:00 hora AR)
            endDate: string;         // 'YYYY-MM-DD' (inclusive, hasta las 23:59 hora AR)
            rangeLabel: string;      // 'del 2 al 7 de noviembre'
            endLabel: string;        // 'el sábado 7/11'
            percentage: number;      // descuento en toda la web
            /** 3x2: por cada 3 unidades, la más barata sale gratis. No se suma
             *  al %: el motor aplica la opción que más le conviene al cliente. */
            threeForTwo: boolean;
            gift: string;            // texto del regalito (carrito, checkout, WhatsApp)
            campaignCode: string;    // va en el mensaje de WhatsApp
            barStorageKey: string;   // cierre de la barra superior (por sesión)
            /** Extensión anunciada: etiqueta y frase (vacías = sin extensión). */
            extendedBadge?: string;
            extendedText?: string;
            /** Desde cuándo se muestra el aviso "mañana arranca" ('YYYY-MM-DD', 00:00 AR). */
            teaserFrom?: string;
            /** Regalo por unidad elegible (informativo: no cambia los totales). */
            giftPerUnit?: {
                enabled: boolean;
                productName: string;     // 'Libreta A6'
                label: string;           // texto corto del regalo
                value: number;           // precio regular en ARS (lo que el cliente no paga)
                excludeCategories: string[]; // categorías que no reciben regalo
            };
        };
        /**
         * Navidad: cada agenda viene con regalos (anotador A5 + libreta A6 en
         * composé) y el cliente elige el empaque: caja premium al precio de
         * lista, o bolsa con un % OFF. El pack elegido es parte de la línea
         * del carrito (`selectedGiftPack`), porque cambia el precio.
         */
        christmas: {
            enabled: boolean;
            name: string;            // 'Navidad APL'
            badge: string;           // etiqueta corta (barra, cards, carrito)
            startDate: string;       // 'YYYY-MM-DD' (desde las 00:00 hora AR)
            /**
             * 'YYYY-MM-DD' inclusive (hasta las 23:59 AR): último día que se
             * toman pedidos. Antes de eso, "hasta agotar cupos".
             */
            endDate: string;
            endLabel: string;        // 'el martes 22/12'
            campaignCode: string;    // va en el mensaje de WhatsApp
            barStorageKey: string;   // cierre de la barra superior (por sesión)
            /** Categorías que llevan la promo (las demás no la ven). */
            eligibleCategories: string[];
            /**
             * ⚠️ FLAG DE STOCK: cuando se terminen las cajas premium, pasalo a
             * `false`. La opción "Para regalar" queda deshabilitada ("Cajas
             * agotadas") y todo pasa a "Para mí" (bolsa + % OFF).
             */
            premiumBoxAvailable: boolean;
            packs: Record<GiftPackId, {
                label: string;       // 'Para regalar'
                emoji: string;
                percentage: number;  // descuento sobre el precio de la agenda
                packaging: string;   // 'Caja premium navideña'
                note: string;        // una línea debajo del precio
                image: string;
            }>;
            /** Regalos por agenda (informativos: no cambian el total). */
            giftItems: Array<{
                name: string;        // 'Anotador A5'
                value: number;       // precio regular en ARS
                /** Productos (slug) que no llevan este regalo. */
                skipForSlugs?: string[];
                /** Foto del regalo solo (miniatura de la card cuando es el único). */
                image: string;
            }>;
            /** Foto de todos los regalos juntos (miniatura de la card). */
            giftsImage: string;
        };
        /** Preventa del producto principal de la temporada (Kit Mi Año 2027). */
        presale: {
            enabled: boolean;
            slug: string;           // producto en preventa
            name: string;
            badge: string;          // etiqueta en card, ficha y barra
            startDate: string;      // 'YYYY-MM-DD'
            endDate: string;        // 'YYYY-MM-DD' (inclusive, hasta las 23:59)
            endLabel: string;       // cómo se nombra el cierre en los textos
            countdownFromDays: number; // "Quedan X días" sólo en los últimos N días
            campaignCode: string;   // va en el mensaje de WhatsApp para identificar pedidos
            ctaLabel: string;       // único texto del botón principal en todo el sitio
            delivery: string;       // plazo de entrega
            closedLabel: string;    // badge cuando terminó
            closedMessage: string;  // texto de la ficha cuando terminó
            barStorageKey: string;  // cierre de la barra superior (por sesión)
            /** Fichas de agenda suelta que muestran la comparación con el kit. */
            compareFrom: Record<string, InteriorType>;
            /** Versión de entrada del kit (la del "desde"). */
            entryInterior: InteriorType;
        };
    };
}

export const vars: AppVars = {
    appName: 'AlPie Tienda Feliz',
    phoneNumber: '+5493364364774',
    email: 'alpiedelaletracuadernos@gmail.com',
    address: 'Centro, San Nicolas, Argentina',
    locale: 'es-ES',
    apiBaseUrl: '',
    siteUrl: 'https://alpiedelaletracuadernos.github.io/tienda/',
    supportHours: 'Lun-Vie 09:00-18:00',
    social: {
        facebook: 'https://facebook.com/alpie',
        instagram: 'https://www.instagram.com/alpiedelaletra.cuadernos/profilecard/?igsh=NG1sdHY5djZnMm1j',
        whatsapp: '5493364364774'
    },
    maxUploadSizeBytes: 5 * 1024 * 1024, // 5 MB
    dateFormat: 'dd/MM/yyyy',
    personalizationSurcharge: 8000, // Recargo por personalizar la tapa
    shippingNote: 'El costo del envío corre por cuenta del comprador.',
    delivery: {
        time: '5 días hábiles',
        stockNote: 'puede ser menos si hay stock, consultanos',
        text: 'Entrega en 5 días hábiles (puede ser menos si hay stock, consultanos)',
    },
    cuentaDni: {
        enabled: true,
        label: 'Cuenta DNI',
        benefit: '20% de reintegro',
        days: 'de lunes a viernes',
        howTo: 'Te mandamos el link de pago por WhatsApp al confirmar el pedido.',
    },
    promotions: {
        discount: {
            enabled: false,
            percentage: 0,
            applyToPersonalized: true,
            eligibleCategories: ['agendas', 'agendas docentes']
        },
        twoForOne: {
            enabled: false,
            applyToPersonalized: false,
            eligibleCategories: ['agendas', 'agendas docentes']
        },
        hotSale: {
            enabled: false,
            percentage: 25,
            applyToPersonalized: true,
            startDate: '2026-05-11',
            endDate:   '2026-05-13',
            label:     'Hot Sale',
            storageKey: 'hs26_modal_seen',
        },
        cyberWeek: {
            enabled: true,
            name: 'Black Friday APL',
            badge: 'BLACK FRIDAY',
            startDate: '2026-11-26',
            endDate:   '2026-11-30',
            rangeLabel: 'del 26 al 30 de noviembre',
            endLabel: 'el lunes 30/11',
            percentage: 15,
            threeForTwo: false,
            gift: 'Libreta A6 en composé de regalo (precio regular $5.000)',
            campaignCode: 'BF26',
            barStorageKey: 'bf26_bar_dismissed',
            teaserFrom: '2026-11-25',
            giftPerUnit: {
                enabled: true,
                productName: 'Libreta A6',
                label: 'Libreta A6 en composé',
                value: 5000,
                excludeCategories: ['libretas'],
            },
        },
        christmas: {
            enabled: true,
            name: 'Navidad APL',
            badge: 'NAVIDAD',
            startDate: '2026-12-13',
            // Hasta agotar stock; el 22/12 se dejan de tomar pedidos y la
            // promo se apaga sola (el 23/12 la web vuelve a la normalidad).
            endDate: '2026-12-22',
            endLabel: 'el martes 22/12',
            campaignCode: 'NAV26',
            barStorageKey: 'nav26_bar_dismissed',
            eligibleCategories: ['agendas', 'agendas docentes'],
            // ⚠️ Pasar a false cuando se terminen las cajas premium.
            premiumBoxAvailable: true,
            packs: {
                premium: {
                    label: 'Para regalar',
                    emoji: '🎁',
                    percentage: 0,
                    packaging: 'Caja premium navideña',
                    note: 'En caja premium, lista para el arbolito',
                    image: 'assets/navidad/caja-premium.webp',
                },
                simple: {
                    label: 'Para mí',
                    emoji: '🛍️',
                    percentage: 10,
                    packaging: 'Bolsa con tarjeta De/Para',
                    note: 'Mismos regalos, en bolsa con tarjeta De/Para',
                    image: 'assets/navidad/bolsa.webp',
                },
            },
            giftItems: [
                { name: 'Anotador A5', value: 8200, image: 'assets/navidad/trio.webp' },
                { name: 'Libreta A6', value: 5000, image: 'assets/productos/libretas-a6_0001_thumb.webp' },
            ],
            giftsImage: 'assets/navidad/trio.webp',
        },
        presale: {
            enabled: true,
            slug: 'kit-mi-ano-2027',
            name: 'Kit Mi Año 2027',
            badge: 'PREVENTA',
            startDate: '2026-10-05',
            endDate:   '2026-10-16',
            endLabel:  'el viernes 16/10',
            countdownFromDays: 5,
            campaignCode: 'KIT27',
            ctaLabel: 'Quiero mi kit',
            delivery: 'Se entrega 5 días hábiles después de la compra',
            closedLabel: 'PREVENTA CERRADA',
            closedMessage:
                'La preventa del Kit Mi Año 2027 cerró el 16/10. Las agendas 2027 siguen disponibles por separado.',
            barStorageKey: 'presale27_bar_dismissed',
            compareFrom: {
                'agenda-semanal-a5': 'semanal sin horarios',
                'agenda-diaria-a5': 'diaria',
            },
            entryInterior: 'semanal sin horarios',
        }
    }
};

export default vars;