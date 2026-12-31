"use client";

import Link from "next/link";
import { Wifi, QrCode, MessageCircle, TrendingUp, ArrowRight, ShieldCheck } from "lucide-react";

export function ValhallaWifiBanner() {
  return (
    <section className="relative py-20 lg:py-28 overflow-hidden bg-[#050b16] text-white" aria-label="ValhallaWifi Bienvenida Inteligente">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(34,211,238,0.20),transparent_45%),radial-gradient(ellipse_at_bottom_left,rgba(59,130,246,0.18),transparent_45%)]" aria-hidden="true" />
      <div
        className="absolute inset-0 opacity-[0.08]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(103,232,249,0.35) 1px, transparent 1px), linear-gradient(90deg, rgba(103,232,249,0.35) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
        aria-hidden="true"
      />
      {/* animated rings */}
      <div className="absolute right-[8%] top-1/2 -translate-y-1/2 hidden lg:block" aria-hidden="true">
        {[120, 180, 240, 300].map((size, i) => (
          <span
            key={size}
            className="absolute rounded-full border border-cyan-300/20"
            style={{
              width: size,
              height: size,
              left: -size / 2,
              top: -size / 2,
              animation: `wifi-pulse ${3.6 + i * 0.4}s ease-in-out ${i * 0.35}s infinite`,
            }}
          />
        ))}
        <span className="absolute w-4 h-4 -left-2 -top-2 rounded-full bg-cyan-300 shadow-[0_0_25px_rgba(34,211,238,0.9)]" />
      </div>

      <div className="container mx-auto px-6 lg:px-10 relative z-10">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 bg-cyan-400/10 border border-cyan-300/30 text-cyan-200 px-4 py-2 rounded-full text-sm font-semibold mb-6">
            <Wifi size={16} className="text-cyan-300" />
            Nuevo servicio para negocios
            <span className="w-2 h-2 rounded-full bg-cyan-300 animate-pulse" />
          </div>

          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black leading-[1.05] mb-5">
            ValhallaWifi
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-sky-300 to-blue-400">
              Bienvenida Inteligente
            </span>
          </h2>

          <p className="text-slate-300 text-lg sm:text-xl leading-relaxed max-w-2xl mb-8">
            Que tu Wi-Fi deje de ser un gasto y se convierta en ventas:{" "}
            <span className="text-cyan-200 font-semibold">cobros QR sin fricción</span>, prioridad a
            cajas/POS y un flujo de conexión que captura clientes o impulsa tu TikTok.
          </p>

          <div className="flex flex-wrap gap-3 mb-8">
            {[
              { icon: QrCode, label: "QR estables en hora pico" },
              { icon: MessageCircle, label: "Captura WhatsApp" },
              { icon: TrendingUp, label: "Impulso en TikTok" },
              { icon: ShieldCheck, label: "100% personalizable" },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-slate-200">
                <item.icon size={16} className="text-cyan-300" />
                {item.label}
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <Link
              href="/valhallawifi"
              className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 font-black px-7 py-4 rounded-2xl hover:scale-[1.02] transition-all shadow-[0_0_30px_rgba(34,211,238,0.25)]"
            >
              CONOCER VALHALLAWIFI
              <ArrowRight size={18} />
            </Link>
            <a
              href="https://wa.me/59164256727?text=Hola,%20quiero%20informaci%C3%B3n%20sobre%20ValhallaWifi%20(Bienvenida%20Inteligente)%20para%20mi%20negocio"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-white/5 border border-cyan-300/30 text-cyan-100 font-bold px-7 py-4 rounded-2xl hover:bg-white/10 transition-all"
            >
              <MessageCircle size={18} className="text-cyan-300" />
              Cotizar por WhatsApp
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
