// src/components/christmas/useChristmasClock.ts
//
// "Ahora" de la promo Navidad, refrescado cada minuto para cruzar la
// medianoche (cambia el texto de urgencia sin recargar la página).
import { useEffect, useState } from 'react';
import { promoNow } from '@/config/cyberweek';
import { christmasUrgency, isChristmasActive } from '@/config/christmas';

export function useChristmasClock() {
  const [now, setNow] = useState(promoNow);

  useEffect(() => {
    const id = window.setInterval(() => setNow(promoNow()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  return {
    now,
    active: isChristmasActive(now),
    /** Cupos limitados / Quedan X días / Último día (cierre real: 22/12). */
    urgency: christmasUrgency(now),
  };
}
