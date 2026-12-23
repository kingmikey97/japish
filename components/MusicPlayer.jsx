'use client';

import { useEffect, useRef, useCallback } from 'react';
import { Volume2, VolumeX, Music } from 'lucide-react';
import { useMusic } from '@/contexts/MusicContext';

export default function MusicPlayer({ autoPlay = false }) {
  const { isPlaying, currentSong, togglePlay, play } = useMusic();
  const interactionListenerRef = useRef(null);

  const clearAutoplayRetry = useCallback(() => {
    if (!interactionListenerRef.current) return;
    document.removeEventListener('pointerdown', interactionListenerRef.current);
    document.removeEventListener('keydown', interactionListenerRef.current);
    interactionListenerRef.current = null;
  }, []);

  useEffect(() => {
    if (!autoPlay) return;
    let cancelled = false;

    const tryAutoPlay = async () => {
      const ok = await play();
      if (cancelled || ok || interactionListenerRef.current) return;

      // Si el navegador bloqueó el autoplay, arrancar en la primera interacción
      const onInteraction = async (e) => {
        if (e.target?.closest?.('[data-music-toggle]')) {
          clearAutoplayRetry();
          return; // el botón flotante ya se encarga de play/pause
        }
        clearAutoplayRetry();
        await play();
      };

      interactionListenerRef.current = onInteraction;
      document.addEventListener('pointerdown', onInteraction);
      document.addEventListener('keydown', onInteraction);
    };

    tryAutoPlay();

    return () => {
      cancelled = true;
      clearAutoplayRetry();
    };
  }, [autoPlay, play, clearAutoplayRetry]);

  return (
    <>
      {/* Botón flotante */}
      <button
        data-music-toggle
        onClick={togglePlay}
        className="fixed bottom-6 left-6 w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-all z-40 group"
        title={isPlaying ? 'Pausar música' : 'Reproducir música'}
      >
        {!isPlaying ? (
          <VolumeX size={28} className="text-white" />
        ) : (
          <div className="relative">
            <Volume2 size={28} className="text-white" />
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
          </div>
        )}
      </button>

      {/* Info de canción */}
      {isPlaying && (
        <div className="fixed bottom-24 left-6 bg-black/80 backdrop-blur-sm border border-white/20 rounded-xl px-4 py-2 z-30 animate-fade-in">
          <div className="flex items-center gap-2">
            <Music size={16} className="text-purple-400 animate-pulse" />
            <p className="text-white text-sm font-bold">{currentSong.title}</p>
          </div>
        </div>
      )}
    </>
  );
}
