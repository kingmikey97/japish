"use client";

import Link from "next/link";
import { Bus, MapPin, Ticket, Wine, Clock, Sparkles, Wifi, ArrowRight } from "lucide-react";

const particles = [
  { left: "6%", top: "20%", delay: "0s", duration: "6s" },
  { left: "15%", top: "70%", delay: "1.2s", duration: "7s" },
  { left: "24%", top: "35%", delay: "2.4s", duration: "5s" },
  { left: "33%", top: "85%", delay: "0.6s", duration: "8s" },
  { left: "42%", top: "15%", delay: "3.1s", duration: "6s" },
  { left: "51%", top: "60%", delay: "1.8s", duration: "9s" },
  { left: "60%", top: "30%", delay: "4.2s", duration: "7s" },
  { left: "69%", top: "75%", delay: "0.9s", duration: "6s" },
  { left: "78%", top: "25%", delay: "2.7s", duration: "8s" },
  { left: "87%", top: "65%", delay: "3.6s", duration: "5s" },
  { left: "94%", top: "40%", delay: "1.5s", duration: "7s" },
  { left: "11%", top: "50%", delay: "4.8s", duration: "6s" },
];

export function MadnessBanner() {
  return (
    <section
      aria-label="Buses para Non Stop The Madness"
      className="relative py-24 overflow-hidden"
    >
      {/* Fondo animado */}
      <div className="madness-gradient absolute inset-0" aria-hidden="true" />

      {/* Imagen del evento con la misma animación que en la compra de boletos */}
      <div className="nonstop-bg-layer madness-bg-contained" aria-hidden="true" />
      <div className="nonstop-bg-veil madness-bg-contained" aria-hidden="true" />

      {/* Partículas flotantes (se mantienen) */}
      <div className="absolute inset-0 opacity-20" aria-hidden="true">
        {particles.map((particle, index) => (
          <span
            key={index}
            className="madness-particle absolute w-2 h-2 bg-yellow-400 rounded-full"
            style={{
              left: particle.left,
              top: particle.top,
              animationDelay: particle.delay,
              animationDuration: particle.duration,
            }}
          />
        ))}
      </div>

      {/* Contenido */}
      <div className="container mx-auto px-6 relative z-10 text-center">
        <div className="inline-flex items-center gap-2 bg-yellow-400 text-purple-900 font-black px-5 py-2 rounded-full mb-6">
          <Sparkles size={18} />
          GRUPO PARTICULAR / PRIVADO
          <Sparkles size={18} />
        </div>

        <h2 className="text-5xl md:text-7xl lg:text-8xl font-black text-white mb-4 drop-shadow-[0_0_30px_rgba(255,255,0,0.5)]">
          BUSES PARA NONSTOP THE MADNESS
        </h2>
        <h3 className="text-3xl md:text-5xl lg:text-6xl font-black text-yellow-400 mb-8 drop-shadow-[0_0_20px_rgba(255,165,0,0.8)]">
          VAMONOS A LA MADNESS!!!
        </h3>

        <div className="flex items-center justify-center gap-4 mb-8 flex-wrap">
          <div className="bg-white/10 backdrop-blur-sm border-2 border-yellow-400 rounded-2xl px-6 py-3 flex items-center gap-2">
            <MapPin className="text-yellow-400" size={22} />
            <p className="text-white font-bold text-lg md:text-xl">La Paz → Cochabamba</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm border-2 border-cyan-400 rounded-2xl px-6 py-3 flex items-center gap-2">
            <ArrowRight className="text-cyan-300" size={22} />
            <p className="text-white font-bold text-lg md:text-xl">Viaje SOLO DE IDA</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm border-2 border-pink-400 rounded-2xl px-6 py-3 flex items-center gap-2">
            <Ticket className="text-pink-300" size={22} />
            <p className="text-white font-bold text-lg md:text-xl">Bs. 250</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm border-2 border-purple-400 rounded-2xl px-6 py-3 flex items-center gap-2">
            <Wine className="text-purple-200" size={22} />
            <p className="text-white font-bold text-lg md:text-xl">Barra libre: elige tu bebida</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm border-2 border-orange-400 rounded-2xl px-6 py-3 flex items-center gap-2">
            <Bus className="text-orange-300" size={22} />
            <p className="text-white font-bold text-lg md:text-xl">Bus Fiesta 3 filas</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm border-2 border-green-400 rounded-2xl px-6 py-3 flex items-center gap-2">
            <Wifi className="text-green-300" size={22} />
            <p className="text-white font-bold text-lg md:text-xl">WiFi gratis real (lives / conexión)</p>
          </div>
        </div>

        <Link
          href="/japish/nonstop"
          className="inline-block bg-gradient-to-r from-yellow-400 via-pink-500 to-purple-500 text-white font-black text-2xl md:text-3xl px-10 md:px-16 py-5 md:py-7 rounded-3xl hover:scale-110 transition-all shadow-2xl relative overflow-hidden group"
        >
          <span className="relative z-10">RESERVA AHORA</span>
          <div className="absolute inset-0 bg-white/20 transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left" />
        </Link>

        <p className="text-gray-300 mt-6 text-base md:text-lg flex items-center justify-center gap-2">
          <Clock size={18} className="text-yellow-400" />
          Asientos limitados - ¡No te quedes sin el tuyo!
        </p>
      </div>
    </section>
  );
}
