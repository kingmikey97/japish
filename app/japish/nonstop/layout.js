'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import MusicPlayer from '@/components/MusicPlayer';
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
    <>
      {children}
      {!isAdminRoute && <MusicPlayer autoPlay={pathname === '/japish/nonstop'} />}
    </>
  );
}
