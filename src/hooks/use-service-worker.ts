'use client';

import { useEffect, useState } from 'react';

declare global {
  interface Window {
    swRegistration?: ServiceWorkerRegistration;
  }
}

export function useServiceWorker() {
  const [registration, setRegistration] = useState<ServiceWorkerRegistration | null>(null);
  const [isSupported, setIsSupported] = useState(false);

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      setIsSupported(true);

      // Register service worker
      navigator.serviceWorker
        .register('/sw.js')
        .then((reg) => {
          console.log('Service worker registered:', reg);
          setRegistration(reg);
          window.swRegistration = reg;
        })
        .catch((err) => {
          console.error('Service worker registration failed:', err);
        });
    } else {
      console.warn('Service worker not supported');
    }
  }, []);

  return { registration, isSupported };
}
