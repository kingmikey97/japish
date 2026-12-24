'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import MusicPlayer from '@/components/MusicPlayer';
import NonstopHelpProvider from '@/components/NonstopHelp';
import { useMusic } from '@/contexts/MusicContext';

export default function NonstopLayout({ children }) {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith('/japish/nonstop/admin');
  const { pause } = useMusic();

  useEffect(() => {
    if (isAdminRoute) {
      pause();
    }
  }, [isAdminRoute, pause]);

  return (
    <NonstopHelpProvider>
      {/* Fondo animado y música viven en el layout: se mantienen sin reiniciarse
          durante toda la compra (/japish/nonstop y subrutas), excepto en admin */}
      {!isAdminRoute && (
        <>
          <div className="nonstop-bg-layer" aria-hidden="true" />
          <div className="nonstop-bg-veil" aria-hidden="true" />
        </>
      )}

      <div className="relative z-10">{children}</div>

      {!isAdminRoute && <MusicPlayer autoPlay />}
    </NonstopHelpProvider>
  );
}
