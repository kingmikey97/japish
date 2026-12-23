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
      {children}
      {/* El player vive en el layout: sigue sonando en todas las subrutas del flujo,
          excepto en /japish/nonstop/admin y sus subrutas */}
      {!isAdminRoute && <MusicPlayer autoPlay />}
    </NonstopHelpProvider>
  );
}
