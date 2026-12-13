// src/pages/Index.tsx
import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import Hero from '@/components/home/Hero';
import { FeaturedProducts } from '@/components/home/FeaturedProducts';
import { HowToOrder } from '@/components/home/HowToOrder';
import { Testimonials } from '@/components/home/Testimonials';
import { ShippingInfo } from '@/components/home/ShippingInfo';
import { WhatsAppButton } from '@/components/WhatsAppButton';
import MobileUSPs from '@/components/home/MobileUSPs';
import { PresaleHero } from '@/components/presale/PresaleHero';
import { PresaleValueBlock } from '@/components/presale/PresaleValueBlock';
import { CraftBlock } from '@/components/presale/CraftBlock';
import { isPresaleActive } from '@/config/presale';
import { isCyberWeekActive } from '@/config/cyberweek';
import { CyberHero } from '@/components/cyber/CyberHero';
import { isChristmasActive } from '@/config/christmas';
import { ChristmasHero } from '@/components/christmas/ChristmasHero';
import Promo2x1Modal from '@/components/promos/Promo2x1';
import HotSaleBanner from '@/components/promos/HotSaleBanner';
import HotSaleModal from '@/components/promos/HotSaleModal';
import AppVars from '../data/data';

//promociones
import vars from '@/data/data';

const LADDER_LABEL = '15% en 1u • 20% en 2u • 30% en 3+u';

const BLACK_FRIDAY_ACTIVE = false;

const Index = () => {
  // Durante la preventa la portada empuja el kit; el 17/10 vuelve sola la
  // portada habitual.
  const presaleOn = isPresaleActive();
  // Cyber Week (2 al 7/11): portada propia; el 8/11 vuelve sola la habitual.
  const cyberOn = isCyberWeekActive();
  // Navidad (desde el 13/12, hasta agotar stock): portada y sección propias.
  const xmasOn = isChristmasActive();

  // Links a secciones desde otras páginas (pie de página): /?s=como-pedir.
  // Con HashRouter no se pueden usar anclas (#seccion) en la URL.
  const [searchParams] = useSearchParams();
  const section = searchParams.get('s');
  useEffect(() => {
    if (!section) return;
    const t = window.setTimeout(
      () => document.getElementById(section)?.scrollIntoView({ behavior: 'smooth' }),
      100
    );
    return () => window.clearTimeout(t);
  }, [section]);
  return (
    <div className="min-h-screen w-full overflow-x-clip">
      <HotSaleBanner />
      <HotSaleModal />
      {vars.promotions.twoForOne.enabled && (
        <>
          {/* ——— Barra de anuncio 2x1 ——— */}
          <div className="sticky top-16 z-40 w-full bg-notice/90 backdrop-blur supports-[backdrop-filter]:backdrop-blur border-b border-notice-border">
            <div className="container px-4 py-2">
              <div className="flex items-center justify-center gap-2 text-center">
                {/* etiqueta responsive (envuelve a varias líneas si hace falta) */}
                {/* <span className="inline-flex items-center justify-center rounded-full border border-amber-300 bg-white px-3 py-1 text-[0.8rem] font-semibold text-notice-foreground whitespace-normal break-words">
              {LADDER_LABEL}
            </span> */}
                <a
                  href="/catalogo"
                  className=" inline text-sm font-medium text-notice-foreground underline underline-offset-4 hover:no-underline"
                >
                  2x1 en diseños en stock. ¡Aprovechá la oferta!
                </a>
              </div>
            </div>
          </div>

          {/* ——— Modal 2×1 (sólo diseños en stock) con delay/cooldown ——— */}
          <Promo2x1Modal
            waNumber={AppVars.phoneNumber}
            cooldownDays={7} // no reabrir por 7 días tras cerrar
            delayMs={5500} // delay mínimo recomendado para no ser intrusivo
          />
        </>
      )}
      {vars.promotions.discount.enabled && (
        <>
          {/* ——— Barra de anuncio 2x1 ——— */}
          <div className="sticky top-16 z-40 w-full bg-notice/90 backdrop-blur supports-[backdrop-filter]:backdrop-blur border-b border-notice-border">
            <div className="container px-4 py-2">
              <div className="flex items-center justify-center gap-2 text-center">
                {/* etiqueta responsive (envuelve a varias líneas si hace falta) */}
                {/* <span className="inline-flex items-center justify-center rounded-full border border-amber-300 bg-white px-3 py-1 text-[0.8rem] font-semibold text-notice-foreground whitespace-normal break-words">
              {LADDER_LABEL}
            </span> */}
                <a
                  href="/catalogo"
                  className=" inline text-sm font-medium text-notice-foreground underline underline-offset-4 hover:no-underline"
                >
                  Descuento del {vars.promotions.discount.percentage}% en diseños seleccionados
                </a>
              </div>
            </div>
          </div>
        </>
      )}

      <Header />
      <main>
        {xmasOn ? (
          <ChristmasHero />
        ) : cyberOn ? (
          <CyberHero />
        ) : presaleOn ? (
          <PresaleHero />
        ) : (
          <Hero />
        )}
        <MobileUSPs />
        {presaleOn && <PresaleValueBlock />}
        <FeaturedProducts />
        {presaleOn && <CraftBlock />}

        <section id="como-pedir" className="scroll-mt-24">
          <HowToOrder />
        </section>

        <section id="opiniones" className="scroll-mt-24">
          <Testimonials />
        </section>

        <section id="contacto" className="scroll-mt-24">
          <ShippingInfo />
        </section>
      </main>

      <Footer />
      <WhatsAppButton variant="floating" />
    </div>
  );
};

export default Index;
