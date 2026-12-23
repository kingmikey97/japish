'use client';

import { createContext, useContext, useState, useRef, useEffect, useCallback } from 'react';

const MusicContext = createContext();

// ============================================
// PLAYLIST
// ============================================
const PLAYLIST = [
  { title: 'Party Song 1', url: '/music/song1.mp3' },
];

export function MusicProvider({ children }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrack, setCurrentTrack] = useState(0);
  const audioRef = useRef(null);
  const currentTrackRef = useRef(0);

  useEffect(() => {
    // Crear el elemento de audio una sola vez (sin autoplay global)
    if (!audioRef.current) {
      const audio = new Audio(PLAYLIST[0].url);
      audio.volume = 0.5;
      audio.loop = false;

      // Cuando termine la canción, pasar a la siguiente
      audio.addEventListener('ended', () => {
        const nextTrack = (currentTrackRef.current + 1) % PLAYLIST.length;
        currentTrackRef.current = nextTrack;
        setCurrentTrack(nextTrack);
        audio.src = PLAYLIST[nextTrack].url;
        audio.play().catch((err) => {
          console.log('No se pudo reproducir la siguiente canción:', err);
          setIsPlaying(false);
        });
      });

      audioRef.current = audio;
    }

    return () => {
      // NO destruir el audio al desmontar
      // Esto permite que la música continúe entre páginas
    };
  }, []);

  // Cambiar canción cuando currentTrack cambia por acción externa
  useEffect(() => {
    currentTrackRef.current = currentTrack;
  }, [currentTrack]);

  const play = useCallback(async () => {
    if (!audioRef.current) return false;
    try {
      await audioRef.current.play();
      setIsPlaying(true);
      return true;
    } catch (err) {
      console.log('No se pudo reproducir la música:', err);
      setIsPlaying(false);
      return false;
    }
  }, []);

  const pause = useCallback(() => {
    if (!audioRef.current) return;
    audioRef.current.pause();
    setIsPlaying(false);
  }, []);

  const togglePlay = useCallback(() => {
    if (audioRef.current && !audioRef.current.paused) {
      pause();
    } else {
      play();
    }
  }, [play, pause]);

  const value = {
    isPlaying,
    currentTrack,
    currentSong: PLAYLIST[currentTrack],
    play,
    pause,
    togglePlay,
  };

  return (
    <MusicContext.Provider value={value}>
      {children}
    </MusicContext.Provider>
  );
}

export function useMusic() {
  const context = useContext(MusicContext);
  if (!context) {
    throw new Error('useMusic debe usarse dentro de MusicProvider');
  }
  return context;
}