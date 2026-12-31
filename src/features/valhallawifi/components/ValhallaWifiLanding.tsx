"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Wifi,
  ArrowRight,
  MessageCircle,
  ShieldCheck,
  Zap,
  QrCode,
  Smartphone,
  Users,
  TrendingUp,
  CheckCircle2,
  XCircle,
  Clock,
  Palette,
  SignalHigh,
  PlayCircle,
  Building2,
  Sparkles,
  ChevronRight,
  Radio,
  Waves,
  SlidersHorizontal,
  Ban,
} from "lucide-react";

type ObjectiveMode = "whatsapp" | "tiktok";

const WHATSAPP_BASE = "https://wa.me/59164256727";

const MESSAGES: Record<ObjectiveMode, string> = {
  whatsapp:
    "Hola, quiero cotizar ValhallaWifi (Bienvenida Inteligente) para mi negocio. Me interesa el modo Captura de WhatsApp para posventa, base de clientes y fidelización.",
  tiktok:
    "Hola, quiero cotizar ValhallaWifi (Bienvenida Inteligente) para mi negocio. Me interesa el modo Impulso en TikTok para aumentar vistas y seguidores al conectarse.",
};

const HERO_MESSAGE =
  "Hola, quiero cotizar ValhallaWifi (Bienvenida Inteligente) para mi negocio. Quiero usar mi Wi-Fi como herramienta de marketing y asegurar mis cobros QR.";

function waLink(message: string) {
  return `${WHATSAPP_BASE}?text=${encodeURIComponent(message)}`;
}

const badges = [
  { icon: TrendingUp, label: "Wi-Fi que impulsa ventas" },
  { icon: QrCode, label: "Cobros QR sin fricción" },
  { icon: ShieldCheck, label: "Prioridad a cajas y POS" },
];

const beforeAfter = [
  {
    problem: "La señal móvil se satura y los QR no cargan en hora pico.",
    solution:
      "Carril priorizado para cajas/POS: tus cobros y operaciones críticas mantienen estabilidad.",
    icon: QrCode,
  },
  {
    problem: "Das Wi-Fi gratis pero no sabes quiénes son tus clientes ni cómo volver a contactarlos.",
    solution:
      "Bienvenida Inteligente con registro: construyes base de clientes para promos, recordatorios y recurrencia.",
    icon: Users,
  },
  {
    problem: "Tu red es un gasto invisible y no tienes control sobre quién la usa.",
    solution:
      "Control total de tu red: define tiempos, velocidades, horarios y acceso por dispositivo, con lista negra para bloquear equipos no deseados.",
    icon: SlidersHorizontal,
  },
  {
    problem: "Todos compiten por el mismo ancho de banda y tu operación se vuelve lenta.",
    solution:
      "Segmentación inteligente: separa la red de clientes de la red de trabajo para que tu negocio nunca se detenga.",
    icon: ShieldCheck,
  },
  {
    problem: "Tu Wi-Fi no aporta nada a la imagen de tu marca.",
    solution:
      "Acceso de Marca 100% personalizado: cada conexión muestra tu identidad y promociona tu negocio, incluso por temporada.",
    icon: Sparkles,
  },
];

const features = [
  {
    icon: TrendingUp,
    title: "Marketing en cada conexión",
    desc: "Cada persona que se conecta ve tu marca y puede dejar su WhatsApp o seguir tus redes.",
  },
  {
    icon: Zap,
    title: "Cobros QR que sí pasan",
    desc: "Segmentación inteligente que separa el tráfico de clientes del tráfico crítico de tu operación.",
  },
  {
    icon: MessageCircle,
    title: "Base real de clientes",
    desc: "Pide WhatsApp al conectarse y arma tu lista para campañas, ofertas y posventa.",
  },
  {
    icon: SlidersHorizontal,
    title: "Control total de tu red",
    desc: "Define tiempo de conexión, velocidad, horarios y límites por dispositivo según tu negocio.",
  },
  {
    icon: Ban,
    title: "Lista negra y acceso seguro",
    desc: "Bloquea equipos no deseados y mantén tu red ordenada, segura y solo para tus clientes.",
  },
  {
    icon: Palette,
    title: "100% personalizable",
    desc: "Diseño, mensajes, promociones y campañas por temporada. Tu Bienvenida Inteligente evoluciona contigo.",
  },
];

const cases = [
  {
    name: "Café / Restaurante",
    result: "Más pagos QR completados en hora pico",
    quote: "La conexión de clientes dejó de afectar las ventas y ahora cada visita también impulsa la marca.",
    tag: "Gastronomía",
  },
  {
    name: "Gimnasio / Centro fitness",
    result: "Clientes registrados y campañas por WhatsApp",
    quote: "El Wi-Fi pasó de ser un gasto a una herramienta para contactar clientes y traerlos de vuelta.",
    tag: "Fitness",
  },
  {
    name: "Tienda / Comercio",
    result: "Más seguidores y visitas repetidas",
    quote: "La Bienvenida Inteligente convirtió cada conexión en una oportunidad de venta y visibilidad.",
    tag: "Retail",
  },
];

export function ValhallaWifiLanding() {
  const [activeTab, setActiveTab] = useState<"video" | "casos">("video");
  const [mode, setMode] = useState<ObjectiveMode>("whatsapp");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Configura aquí el video cuando lo tengas (YouTube/TikTok embed o archivo .mp4 en /public).
  const videoUrl = "";
  const [showPlayer, setShowPlayer] = useState(false);

  const currentMessage = MESSAGES[mode];
  const currentWa = waLink(currentMessage);

  // Animated wifi waves on canvas (product-related animation)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let w = 0;
    let h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const rings: { r: number; alpha: number; speed: number }[] = [];
    for (let i = 0; i < 6; i++) {
      rings.push({ r: 40 + i * 55, alpha: 0.35 - i * 0.04, speed: 0.35 + i * 0.03 });
    }

    const particles: { x: number; y: number; vx: number; vy: number; a: number; s: number }[] = [];
    for (let i = 0; i < 36; i++) {
      particles.push({
        x: Math.random() * 1200,
        y: Math.random() * 800,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        a: 0.15 + Math.random() * 0.35,
        s: 1 + Math.random() * 2.2,
      });
    }

    let t = 0;
    const draw = () => {
      t += 0.008;
      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.78;
      const cy = h * 0.45;

      // glow
      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * 0.45);
      glow.addColorStop(0, "rgba(34, 211, 238, 0.18)");
      glow.addColorStop(0.35, "rgba(59, 130, 246, 0.10)");
      glow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      // wifi arcs
      for (let i = 0; i < rings.length; i++) {
        const ring = rings[i];
        const pulse = 1 + Math.sin(t * 1.8 - i * 0.5) * 0.04;
        const rr = ring.r * pulse + ((t * 22 * ring.speed) % 55);
        const alpha = Math.max(0, ring.alpha - rr / 900);
        ctx.beginPath();
        ctx.arc(cx, cy, rr, Math.PI * 1.05, Math.PI * 1.95);
        ctx.strokeStyle = `rgba(103, 232, 249, ${alpha})`;
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // core dot
      ctx.beginPath();
      ctx.arc(cx, cy, 5 + Math.sin(t * 2) * 1.5, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(34, 211, 238, 0.9)";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, cy, 14 + Math.sin(t * 2) * 2, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(34, 211, 238, 0.35)";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // floating network particles
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < -20) p.x = w + 20;
        if (p.x > w + 20) p.x = -20;
        if (p.y < -20) p.y = h + 20;
        if (p.y > h + 20) p.y = -20;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.s, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(148, 210, 255, ${p.a})`;
        ctx.fill();
      }

      // connection lines near core
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const dx = p.x - cx;
        const dy = p.y - cy;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 220) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(cx, cy);
          ctx.strokeStyle = `rgba(34, 211, 238, ${0.12 * (1 - dist / 220)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  const embedSrc = useMemo(() => {
    if (!videoUrl.trim()) return "";
    const url = videoUrl.trim();
    // YouTube
    const yt = url.match(
      /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/
    );
    if (yt) return `https://www.youtube.com/embed/${yt[1]}?rel=0`;
    // TikTok (basic embed)
    const tk = url.match(/tiktok\.com\/@[^/]+\/video\/(\d+)/);
    if (tk) return `https://www.tiktok.com/embed/v2/${tk[1]}`;
    // direct mp4
    if (url.match(/\.mp4(\?|$)/i)) return url;
    // already an embed link
    if (url.includes("/embed/")) return url;
    return url;
  }, [videoUrl]);

  const isMp4 = embedSrc.match(/\.mp4(\?|$)/i);

  return (
    <main className="bg-[#050b16] text-white overflow-x-hidden" data-nav-bg="#050b16">
      {/* HERO */}
      <section className="relative min-h-[92vh] flex items-center pt-24 pb-16 overflow-hidden" data-nav-bg="#050b16">
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" aria-hidden="true" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(14,116,214,0.22),transparent_45%),radial-gradient(ellipse_at_bottom_right,rgba(6,182,212,0.18),transparent_45%)]" />
        <div
          className="absolute inset-0 opacity-[0.12]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(103,232,249,0.25) 1px, transparent 1px), linear-gradient(90deg, rgba(103,232,249,0.25) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
          }}
          aria-hidden="true"
        />
        {/* Logo ValhallaWifi como fondo decorativo grande */}
        <div className="absolute inset-0 pointer-events-none z-[1]" aria-hidden="true">
          <div className="absolute right-[-6%] sm:right-[0%] lg:right-[4%] top-1/2 -translate-y-1/2 w-[72vw] sm:w-[56vw] lg:w-[42vw] max-w-[720px] aspect-[626/732] opacity-[0.18] sm:opacity-[0.22] lg:opacity-[0.28] blur-[0.5px]">
            <Image
              src="/images/valhallawifi-logo.png"
              alt=""
              fill
              className="object-contain drop-shadow-[0_0_60px_rgba(34,211,238,0.25)]"
              priority
            />
          </div>
        </div>

        <div className="relative z-10 container mx-auto px-6 lg:px-10 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-2 bg-cyan-400/10 border border-cyan-300/30 text-cyan-200 px-4 py-2 rounded-full text-sm font-semibold mb-6 backdrop-blur-sm">
              <Wifi size={16} className="text-cyan-300" />
              ValhallaWifi · Bienvenida Inteligente
              <span className="w-2 h-2 rounded-full bg-cyan-300 animate-pulse" />
            </div>



            <h1 className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-black leading-[1.02] tracking-tight mb-6">
              <span className="text-white">ValhallaWifi usa tu Wi-Fi</span>
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-sky-300 to-blue-400">
                para aumentar tus ventas.
              </span>
            </h1>

            <p className="text-lg sm:text-xl text-slate-300 leading-relaxed max-w-2xl mb-8">
              Convierte la conexión de tu negocio en un{" "}
              <span className="text-cyan-200 font-semibold">Flujo de Conexión</span> con{" "}
              <span className="text-cyan-200 font-semibold">Acceso de Marca</span>: captura clientes,
              impulsa tus redes y fideliza visitas. Y cuando la señal móvil se satura, tu red mantiene
              priorizados los cobros QR y la operación de tus cajas.
            </p>

            <div className="flex flex-wrap gap-3 mb-8">
              {badges.map((b) => (
                <div
                  key={b.label}
                  className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-slate-200 backdrop-blur-sm"
                >
                  <b.icon size={18} className="text-cyan-300" />
                  <span className="font-medium">{b.label}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <a
                href={waLink(HERO_MESSAGE)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 font-black px-7 py-4 rounded-2xl hover:scale-[1.02] transition-all shadow-[0_0_35px_rgba(34,211,238,0.28)]"
              >
                <MessageCircle size={20} />
                COTIZAR POR WHATSAPP
                <ArrowRight size={18} />
              </a>
              <a
                href="#tutorial"
                className="inline-flex items-center justify-center gap-2 bg-white/5 border border-cyan-300/30 text-cyan-100 font-bold px-7 py-4 rounded-2xl hover:bg-white/10 transition-all"
              >
                <PlayCircle size={20} className="text-cyan-300" />
                Ver cómo funciona
              </a>
            </div>

            <p className="mt-6 text-sm text-slate-400 flex items-center gap-2">
              <ShieldCheck size={16} className="text-cyan-400" />
              Tecnología creada por Valhalla Technology con ingenieros apasionados. Personalizable al 100%.
            </p>
          </div>

          {/* Visual mock */}
          <div className="relative">
            <div className="absolute -inset-4 bg-gradient-to-r from-cyan-500/20 to-blue-600/20 blur-3xl rounded-full" aria-hidden="true" />
            <div className="relative bg-gradient-to-b from-slate-800/80 to-slate-950/90 border border-cyan-300/20 rounded-[2rem] p-5 sm:p-7 shadow-2xl backdrop-blur-md">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-400/80" />
                  <div className="w-3 h-3 rounded-full bg-yellow-400/80" />
                  <div className="w-3 h-3 rounded-full bg-green-400/80" />
                </div>
                <div className="text-xs text-cyan-200/80 font-mono bg-cyan-400/10 px-3 py-1 rounded-full border border-cyan-300/20">
                  Bienvenida Inteligente · Activa
                </div>
              </div>

              <div className="bg-[#071427] rounded-2xl border border-white/10 p-5 sm:p-6 space-y-4">
                <div className="text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-600 mb-3 shadow-[0_0_30px_rgba(34,211,238,0.35)]">
                    <Wifi size={32} className="text-white" />
                  </div>
                  <p className="text-cyan-200 text-xs font-bold tracking-[0.2em] uppercase">Tu negocio</p>
                  <h3 className="text-2xl font-black text-white mt-1">Bienvenido a tu Wi-Fi</h3>
                  <p className="text-slate-400 text-sm mt-2">Conéctate gratis y descubre nuestras promos</p>
                </div>

                <div className="space-y-3">
                  <div className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-slate-400 text-sm flex items-center gap-3">
                    <MessageCircle size={16} className="text-green-400" />
                    <span>Tu WhatsApp para promociones</span>
                  </div>
                  <button className="w-full bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 font-black py-3.5 rounded-xl">
                    CONECTARME GRATIS
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2">
                  {[
                    { icon: QrCode, label: "QR estable" },
                    { icon: Users, label: "Clientes" },
                    { icon: TrendingUp, label: "Marketing" },
                  ].map((item) => (
                    <div key={item.label} className="bg-white/5 rounded-xl p-3 text-center border border-white/5">
                      <item.icon size={18} className="text-cyan-300 mx-auto mb-1" />
                      <p className="text-[11px] text-slate-300 font-semibold">{item.label}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
                <span className="flex items-center gap-1"><Radio size={12} className="text-green-400" /> Red activa</span>
                <span className="flex items-center gap-1"><ShieldCheck size={12} className="text-cyan-400" /> Cajas priorizadas</span>
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* SELECTOR DE OBJETIVOS */}
      <section className="py-20 lg:py-28 relative" id="objetivos">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(34,211,238,0.08),transparent_60%)]" aria-hidden="true" />
        <div className="container mx-auto px-6 lg:px-10 relative z-10">
          <div className="max-w-3xl mx-auto text-center mb-12">
            <p className="text-cyan-300 text-sm font-bold tracking-[0.2em] uppercase mb-4">Elige tu objetivo</p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black mb-5">
              Un mismo Wi-Fi, <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-blue-400">dos formas de crecer</span>
            </h2>
            <p className="text-slate-300 text-lg">
              Tú decides qué pasa cuando un cliente se conecta. Cambiamos el flujo según tu meta de negocio.
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8 max-w-6xl mx-auto items-stretch">
            <div className="space-y-4">
              <button
                onClick={() => setMode("whatsapp")}
                className={`w-full text-left p-6 rounded-2xl border-2 transition-all ${
                  mode === "whatsapp"
                    ? "bg-cyan-400/10 border-cyan-300 shadow-[0_0_30px_rgba(34,211,238,0.15)]"
                    : "bg-white/[0.03] border-white/10 hover:border-white/25"
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${mode === "whatsapp" ? "bg-cyan-400 text-slate-950" : "bg-white/10 text-cyan-300"}`}>
                    <MessageCircle size={24} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-xl font-black text-white">Modo A: Captura de WhatsApp</h3>
                      <span className="text-[10px] font-bold bg-green-400/20 text-green-300 px-2 py-1 rounded-full">POSVENTA</span>
                    </div>
                    <p className="text-slate-300 text-sm leading-relaxed">
                      El cliente deja su WhatsApp al conectarse. Construyes una base real para promos,
                      recordatorios y recurrencia.
                    </p>
                  </div>
                </div>
              </button>

              <button
                onClick={() => setMode("tiktok")}
                className={`w-full text-left p-6 rounded-2xl border-2 transition-all ${
                  mode === "tiktok"
                    ? "bg-cyan-400/10 border-cyan-300 shadow-[0_0_30px_rgba(34,211,238,0.15)]"
                    : "bg-white/[0.03] border-white/10 hover:border-white/25"
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${mode === "tiktok" ? "bg-cyan-400 text-slate-950" : "bg-white/10 text-cyan-300"}`}>
                    <TrendingUp size={24} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-xl font-black text-white">Modo B: Impulso en TikTok</h3>
                      <span className="text-[10px] font-bold bg-pink-400/20 text-pink-300 px-2 py-1 rounded-full">ALCANCE</span>
                    </div>
                    <p className="text-slate-300 text-sm leading-relaxed">
                      Al conectarse, el cliente llega a tu perfil o último video. Más vistas, más seguidores
                      y más presencia en cada visita.
                    </p>
                  </div>
                </div>
              </button>

              <div className="bg-slate-900/60 border border-white/10 rounded-2xl p-6">
                <p className="text-sm text-slate-400 mb-2 font-semibold">Lo que obtienes con este modo:</p>
                {mode === "whatsapp" ? (
                  <ul className="space-y-2 text-slate-200">
                    {["Registro rápido y sin fricción al conectarse", "Base de contactos para campañas y ofertas", "Mensajes de posventa que traen clientes de vuelta", "Ideal para restaurantes, cafés, gimnasios y tiendas"].map((t) => (
                      <li key={t} className="flex items-start gap-2 text-sm"><CheckCircle2 size={16} className="text-cyan-400 mt-0.5 shrink-0" />{t}</li>
                    ))}
                  </ul>
                ) : (
                  <ul className="space-y-2 text-slate-200">
                    {["Redirección automática a tu perfil o video al conectarse", "Más vistas reales de personas dentro de tu local", "Crecimiento orgánico de seguidores", "Ideal para marcas que apuestan por contenido y alcance"].map((t) => (
                      <li key={t} className="flex items-start gap-2 text-sm"><CheckCircle2 size={16} className="text-cyan-400 mt-0.5 shrink-0" />{t}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <div className="bg-gradient-to-b from-slate-800/70 to-slate-950/90 border border-cyan-300/20 rounded-3xl p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <p className="text-cyan-300 text-xs font-bold tracking-[0.2em] uppercase mb-4">Vista previa del flujo</p>
                <div className="bg-[#071427] rounded-2xl border border-white/10 p-6 mb-6">
                  <div className="flex items-center gap-3 mb-5">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center">
                      <Wifi size={20} className="text-white" />
                    </div>
                    <div>
                      <p className="text-white font-bold">Bienvenida Inteligente</p>
                      <p className="text-slate-400 text-xs">Acceso de Marca · {mode === "whatsapp" ? "Captura WhatsApp" : "Impulso TikTok"}</p>
                    </div>
                  </div>

                  {mode === "whatsapp" ? (
                    <div className="space-y-3">
                      <div className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-slate-400 text-sm">Nombre (opcional)</div>
                      <div className="bg-white/5 border border-green-400/40 rounded-xl px-4 py-3 text-white text-sm flex items-center gap-2">
                        <MessageCircle size={16} className="text-green-400" /> +591 7XXXXXXX
                      </div>
                      <div className="bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 font-black py-3 rounded-xl text-center text-sm">CONECTARME Y RECIBIR PROMOS</div>
                      <p className="text-[11px] text-slate-500 text-center">Al conectar, entras a la red y quedas en la lista VIP del negocio.</p>
                    </div>
                  ) : (
                    <div className="space-y-3 text-center">
                      <div className="bg-white/5 border border-pink-400/30 rounded-xl p-5">
                        <div className="text-4xl mb-2">🎵</div>
                        <p className="text-white font-bold">Síguenos en TikTok</p>
                        <p className="text-slate-400 text-sm">@tunegocio</p>
                      </div>
                      <div className="bg-gradient-to-r from-pink-500 to-cyan-400 text-white font-black py-3 rounded-xl text-center text-sm">VER VIDEO Y CONECTARME</div>
                      <p className="text-[11px] text-slate-500 text-center">Al conectar, visitas el perfil/video y luego navegas con Wi-Fi.</p>
                    </div>
                  )}
                </div>
              </div>

              <a
                href={currentWa}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 font-black px-6 py-4 rounded-2xl hover:scale-[1.02] transition-all w-full"
              >
                <MessageCircle size={20} />
                QUIERO ESTE MODO
                <ArrowRight size={18} />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ANTES VS DESPUÉS */}
      <section className="py-20 lg:py-28 bg-[#030913] border-y border-white/5">
        <div className="container mx-auto px-6 lg:px-10">
          <div className="max-w-3xl mx-auto text-center mb-12">
            <p className="text-cyan-300 text-sm font-bold tracking-[0.2em] uppercase mb-4">Antes vs. después</p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black mb-5">
              De un Wi-Fi que estorba a un <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-blue-400">Wi-Fi que vende</span>
            </h2>
          </div>

          <div className="max-w-5xl mx-auto space-y-4">
            <div className="hidden md:grid grid-cols-[1fr_60px_1fr] gap-4 px-2 text-sm font-bold text-slate-400 uppercase tracking-wider">
              <span className="flex items-center gap-2"><XCircle size={16} className="text-red-400" /> Antes</span>
              <span></span>
              <span className="flex items-center gap-2"><CheckCircle2 size={16} className="text-cyan-400" /> Con ValhallaWifi</span>
            </div>

            {beforeAfter.map((row, i) => (
              <div key={i} className="grid md:grid-cols-[1fr_60px_1fr] gap-4 items-stretch">
                <div className="bg-red-500/5 border border-red-400/20 rounded-2xl p-5 sm:p-6">
                  <p className="md:hidden text-red-300 text-xs font-bold uppercase mb-2 flex items-center gap-1"><XCircle size={14} /> Antes</p>
                  <p className="text-slate-300 leading-relaxed">{row.problem}</p>
                </div>
                <div className="hidden md:flex items-center justify-center">
                  <div className="w-12 h-12 rounded-full bg-cyan-400/10 border border-cyan-300/30 flex items-center justify-center">
                    <row.icon size={20} className="text-cyan-300" />
                  </div>
                </div>
                <div className="bg-cyan-400/5 border border-cyan-300/25 rounded-2xl p-5 sm:p-6">
                  <p className="md:hidden text-cyan-300 text-xs font-bold uppercase mb-2 flex items-center gap-1"><CheckCircle2 size={14} /> Con ValhallaWifi</p>
                  <p className="text-slate-100 leading-relaxed font-medium">{row.solution}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CARACTERÍSTICAS */}
      <section className="py-20 lg:py-28">
        <div className="container mx-auto px-6 lg:px-10">
          <div className="max-w-3xl mx-auto text-center mb-14">
            <p className="text-cyan-300 text-sm font-bold tracking-[0.2em] uppercase mb-4">Qué incluye</p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black mb-5">
              Más que Wi-Fi: una <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-blue-400">herramienta de negocio</span>
            </h2>
            <p className="text-slate-300 text-lg">
              Desarrollamos e instalamos la solución completa. Tú te enfocas en vender; nosotros en que todo funcione.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {features.map((f) => (
              <div key={f.title} className="bg-white/[0.03] border border-white/10 rounded-2xl p-6 hover:border-cyan-300/30 hover:bg-white/[0.05] transition-all group">
                <div className="w-12 h-12 rounded-xl bg-cyan-400/10 border border-cyan-300/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <f.icon size={22} className="text-cyan-300" />
                </div>
                <h3 className="text-lg font-black text-white mb-2">{f.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* VIDEO + CASOS */}
      <section className="py-20 lg:py-28 bg-[#030913] border-y border-white/5" id="tutorial">
        <div className="container mx-auto px-6 lg:px-10">
          <div className="max-w-3xl mx-auto text-center mb-10">
            <p className="text-cyan-300 text-sm font-bold tracking-[0.2em] uppercase mb-4">Verlo en acción</p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black mb-5">
              Así se siente la <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-blue-400">Bienvenida Inteligente</span>
            </h2>
          </div>

          <div className="max-w-5xl mx-auto">
            <div className="flex gap-2 mb-6 bg-white/5 p-1.5 rounded-2xl border border-white/10 w-full sm:w-fit mx-auto">
              <button
                onClick={() => setActiveTab("video")}
                className={`flex-1 sm:flex-none px-6 py-3 rounded-xl font-bold text-sm transition-all ${activeTab === "video" ? "bg-cyan-400 text-slate-950" : "text-slate-300 hover:text-white"}`}
              >
                Tutorial en acción
              </button>
              <button
                onClick={() => setActiveTab("casos")}
                className={`flex-1 sm:flex-none px-6 py-3 rounded-xl font-bold text-sm transition-all ${activeTab === "casos" ? "bg-cyan-400 text-slate-950" : "text-slate-300 hover:text-white"}`}
              >
                Casos de éxito
              </button>
            </div>

            {activeTab === "video" ? (
              <div className="bg-slate-900/60 border border-white/10 rounded-3xl p-4 sm:p-6">
                <div className="aspect-video rounded-2xl overflow-hidden bg-black/60 border border-white/10 relative">
                  {showPlayer && embedSrc ? (
                    isMp4 ? (
                      <video src={embedSrc} controls className="w-full h-full" />
                    ) : (
                      <iframe
                        src={embedSrc}
                        className="w-full h-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        title="Tutorial ValhallaWifi"
                      />
                    )
                  ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-8">
                      <div className="w-20 h-20 rounded-full bg-cyan-400/15 border border-cyan-300/30 flex items-center justify-center mb-5">
                        <PlayCircle size={40} className="text-cyan-300" />
                      </div>
                      <p className="text-white font-black text-xl mb-2">Tutorial en acción</p>
                      <p className="text-slate-400 max-w-md mb-2 text-sm">
                        Mira el flujo real de conexión en un negocio: desde que el cliente se conecta hasta cómo tu red prioriza los cobros QR.
                      </p>
                      <p className="text-cyan-300/80 text-sm">Estamos preparando este video para mostrarte la experiencia completa.</p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="grid md:grid-cols-3 gap-6">
                {cases.map((c) => (
                  <div key={c.name} className="bg-slate-900/60 border border-white/10 rounded-2xl p-6 flex flex-col">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-[11px] font-bold bg-cyan-400/10 text-cyan-300 px-3 py-1 rounded-full border border-cyan-300/20">{c.tag}</span>
                      <Building2 size={18} className="text-slate-500" />
                    </div>
                    <div className="aspect-[4/3] rounded-xl bg-gradient-to-br from-cyan-500/10 to-blue-600/10 border border-dashed border-cyan-300/25 flex items-center justify-center mb-4">
                      <div className="text-center p-4">
                        <Smartphone size={28} className="text-cyan-300/70 mx-auto mb-2" />
                        <p className="text-slate-400 text-xs">Ejemplo de Bienvenida Inteligente<br />(referencia visual)</p>
                      </div>
                    </div>
                    <h3 className="text-white font-black mb-1">{c.name}</h3>
                    <p className="text-cyan-300 text-sm font-semibold mb-3">{c.result}</p>
                    <p className="text-slate-400 text-sm leading-relaxed">“{c.quote}”</p>
                  </div>
                ))}
                <div className="md:col-span-3 bg-white/[0.03] border border-white/10 rounded-2xl p-5 text-center">
                  <p className="text-slate-300 text-sm">
                    <span className="text-cyan-300 font-semibold">Casos reales en crecimiento:</span> estamos sumando negocios donde ValhallaWifi ya opera, con sus resultados y su Acceso de Marca personalizado.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* PERSONALIZACIÓN / CREADO POR VALHALLA */}
      <section className="py-20 lg:py-28">
        <div className="container mx-auto px-6 lg:px-10">
          <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-10 items-center">
            <div>
              <p className="text-cyan-300 text-sm font-bold tracking-[0.2em] uppercase mb-4">Hecho a tu medida</p>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black mb-5 leading-tight">
                Lo desarrollamos nosotros. <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-blue-400">Lo adaptamos a ti.</span>
              </h2>
              <p className="text-slate-300 text-lg leading-relaxed mb-6">
                ValhallaWifi es una tecnología propia de Valhalla Technology, creada por ingenieros apasionados
                por resolver problemas reales de negocio. Al ser una solución nuestra, no dependemos de plantillas
                rígidas: podemos modificar prácticamente todo según lo que necesites.
              </p>
              <ul className="space-y-3">
                {[
                  "Diseño y mensaje de la Bienvenida Inteligente con tu marca",
                  "Tiempo de conexión, horarios y reglas por temporada",
                  "Promociones, campañas y anuncios especiales (feriados, eventos, ofertas)",
                  "Flujo de conexión: WhatsApp, TikTok, Instagram o página propia",
                  "Segmentación de red para proteger cajas, POS y equipos críticos",
                ].map((t) => (
                  <li key={t} className="flex items-start gap-3 text-slate-200">
                    <CheckCircle2 size={18} className="text-cyan-400 mt-0.5 shrink-0" />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-slate-900/60 border border-white/10 rounded-3xl p-6 sm:p-8">
              <div className="grid grid-cols-2 gap-4">
                {[
                  { icon: Palette, label: "Diseño a tu marca", value: "100%" },
                  { icon: Clock, label: "Tiempo de conexión", value: "A tu medida" },
                  { icon: ShieldCheck, label: "Prioridad POS/cajas", value: "Activa" },
                  { icon: Waves, label: "Promos por temporada", value: "Flexible" },
                ].map((item) => (
                  <div key={item.label} className="bg-white/[0.04] border border-white/10 rounded-2xl p-5 text-center">
                    <item.icon size={24} className="text-cyan-300 mx-auto mb-3" />
                    <p className="text-white font-black text-lg">{item.value}</p>
                    <p className="text-slate-400 text-xs mt-1">{item.label}</p>
                  </div>
                ))}
              </div>
              <div className="mt-5 bg-cyan-400/10 border border-cyan-300/20 rounded-2xl p-4 text-sm text-cyan-100">
                <p className="font-semibold flex items-center gap-2"><Sparkles size={16} className="text-cyan-300" /> Control total, sin depender de terceros.</p>
                <p className="text-slate-300 mt-1">Al ser una tecnología creada por nosotros, evolucionamos tu Bienvenida Inteligente cuando tu negocio lo necesite, incluso por temporadas y campañas especiales.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA FINAL */}
      <section className="py-20 lg:py-28 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,rgba(14,116,214,0.25),transparent_55%)]" aria-hidden="true" />
        <div className="container mx-auto px-6 lg:px-10 relative z-10">
          <div className="max-w-4xl mx-auto text-center bg-gradient-to-b from-slate-800/70 to-slate-950/90 border border-cyan-300/20 rounded-[2rem] p-8 sm:p-12 shadow-[0_0_60px_rgba(34,211,238,0.12)]">
            <div className="inline-flex items-center gap-2 bg-cyan-400/10 border border-cyan-300/30 text-cyan-200 px-4 py-2 rounded-full text-sm font-semibold mb-6">
              <Wifi size={16} className="text-cyan-300" /> ValhallaWifi by Valhalla Technology
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black mb-5">
              Haz que tu Wi-Fi trabaje para tu negocio
            </h2>
            <p className="text-slate-300 text-lg mb-8 max-w-2xl mx-auto">
              Asegura tus cobros QR, fideliza clientes y dale a tu marca una Bienvenida Inteligente en cada conexión.
            </p>
            <a
              href={currentWa}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 font-black px-8 py-4 rounded-2xl hover:scale-[1.02] transition-all shadow-[0_0_35px_rgba(34,211,238,0.28)]"
            >
              <MessageCircle size={20} />
              HABLAR POR WHATSAPP
              <ArrowRight size={18} />
            </a>
            <p className="text-slate-500 text-sm mt-5">Respuesta rápida · Cotización sin compromiso</p>
          </div>
        </div>
      </section>

      {/* NOTA TÉCNICA IMPORTANTE */}
      <section className="py-10 pb-14">
        <div className="container mx-auto px-6 lg:px-10">
          <div className="max-w-4xl mx-auto bg-amber-400/5 border border-amber-300/25 rounded-2xl p-6 sm:p-7 flex gap-4">
            <SignalHigh size={28} className="text-amber-300 shrink-0 mt-1" />
            <div>
              <h3 className="text-amber-200 font-black text-lg mb-2">Nota técnica importante</h3>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                ValhallaWifi optimiza, segmenta y prioriza tu red para que tu operación sea más estable, pero el
                rendimiento final depende de contar con una <span className="text-white font-semibold">línea/enlace de internet activo</span> (o un respaldo acordado) y una <span className="text-white font-semibold">alimentación eléctrica estable</span>. Te asesoramos para dimensionar la solución adecuada a tu afluencia real.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER SECUNDARIO */}
      <section className="py-10 border-t border-white/10 bg-[#040a14]">
        <div className="container mx-auto px-6 lg:px-10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm">
            <p className="text-slate-500">© {new Date().getFullYear()} Valhalla Technology · ValhallaWifi</p>
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
              <Link href="/japish/nonstop" className="text-slate-400 hover:text-cyan-300 transition-colors flex items-center gap-1">
                Buses / Eventos <ChevronRight size={14} />
              </Link>
              <Link href="/servicios#infraestructura" className="text-slate-400 hover:text-cyan-300 transition-colors flex items-center gap-1">
                Infraestructura / Cobertura Hogar <ChevronRight size={14} />
              </Link>
              <a href={WHATSAPP_BASE} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-cyan-300 transition-colors flex items-center gap-1">
                Soporte WhatsApp <ChevronRight size={14} />
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
