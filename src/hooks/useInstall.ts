import { useEffect, useState } from 'react';

interface InstallEvent extends Event {
  prompt: () => Promise<unknown>;
}

/** Offers installation where the browser supports it. Returns null when it does not. */
export function useInstall() {
  const [event, setEvent] = useState<InstallEvent | null>(null);

  useEffect(() => {
    const onOffer = (offer: Event) => {
      offer.preventDefault();
      setEvent(offer as InstallEvent);
    };
    const onInstalled = () => setEvent(null);
    window.addEventListener('beforeinstallprompt', onOffer);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onOffer);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  if (!event) return null;
  return () => {
    setEvent(null); // An offer can only be used once.
    void event.prompt();
  };
}
