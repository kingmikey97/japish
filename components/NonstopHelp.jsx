'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { HelpCircle, X, MessageCircle, Clock, Ticket, CreditCard, Sparkles, Wifi, ArrowRight } from 'lucide-react';
import NonstopAntiFraude from '@/components/NonstopAntiFraude';

const NonstopHelpContext = createContext({ openHelp: () => {}, closeHelp: () => {} });

export function useNonstopHelp() {
  return useContext(NonstopHelpContext);
}

export default function NonstopHelpProvider({ children }) {
  const [isOpen, setIsOpen] = useState(false);
  const [whatsappPagos, setWhatsappPagos] = useState('591XXXXXXXX');

  const openHelp = () => setIsOpen(true);
  const closeHelp = () => setIsOpen(false);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;

    async function cargarWhatsApp() {
      try {
        const { obtenerConfiguracion } = await import('@/lib/database-nonstop');
        const config = await obtenerConfiguracion();
        if (!cancelled && config?.whatsapp_pagos) {
          setWhatsappPagos(config.whatsapp_pagos);
        }
      } catch (error) {
        console.error('Error cargando contacto de ayuda:', error);
      }
    }

    cargarWhatsApp();
    return () => { cancelled = true; };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeHelp();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  return (
    <NonstopHelpContext.Provider value={{ openHelp, closeHelp }}>
      {children}

      {/* Botón general de ayuda en /japish/nonstop y subrutas */}
      <button
        onClick={openHelp}
        className="fixed bottom-6 right-6 z-40 flex items-center gap-2 bg-gradient-to-r from-yellow-400 via-pink-500 to-cyan-400 text-slate-950 font-black px-4 sm:px-5 py-3 sm:py-4 rounded-full shadow-lg shadow-pink-500/40 hover:scale-105 transition-all"
        title="¿Necesitas ayuda?"
        aria-label="Abrir ayuda"
      >
        <HelpCircle size={24} />
        <span className="hidden sm:inline text-sm">AYUDA</span>
      </button>

      {/* Modal de ayuda */}
      {isOpen && (
        <div
          className="fixed inset-0 z-[60] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-fade-in"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeHelp();
          }}
        >
          <div className="bg-gradient-to-br from-purple-950 via-fuchsia-950 to-slate-950 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border-2 border-yellow-300/60 shadow-[0_0_45px_rgba(236,72,153,0.35)]">
            <div className="sticky top-0 bg-gradient-to-r from-yellow-400 via-pink-400 to-cyan-400 p-5 sm:p-6 rounded-t-3xl flex items-center justify-between z-10">
              <h2 className="text-xl sm:text-3xl font-black text-slate-950 flex items-center gap-2">
                <Sparkles size={24} />
                ¿NECESITAS AYUDA?
              </h2>
              <button
                onClick={closeHelp}
                className="w-10 h-10 bg-slate-950 rounded-full flex items-center justify-center hover:scale-110 transition-all"
                title="Cerrar ayuda"
              >
                <X size={24} className="text-white" />
              </button>
            </div>

            <div className="p-6 sm:p-8 space-y-4">
              <p className="text-pink-100 font-bold text-center">
                Te explicamos paso a paso cómo reservar tus asientos para Non Stop Madness 🎉
              </p>

              <div className="bg-red-500/15 border-2 border-red-400/50 rounded-2xl p-4 text-center space-y-1">
                <p className="text-red-200 font-black text-sm sm:text-base flex items-center justify-center gap-2">
                  <ArrowRight size={18} /> VIAJE SOLO DE IDA (La Paz → Cochabamba, NO incluye regreso)
                </p>
                <p className="text-yellow-200 font-bold text-sm">
                  Bs. 250 por asiento • Bus Fiesta 3 filas
                </p>
                <p className="text-green-300 font-bold text-sm flex items-center justify-center gap-2">
                  <Wifi size={16} /> WiFi gratis real a bordo para lives y mantenerse conectado
                </p>
              </div>

              <div className="bg-white/10 border border-white/20 rounded-2xl p-4 sm:p-5 flex gap-4 items-start">
                <Ticket size={28} className="text-yellow-300 shrink-0 mt-1" />
                <div>
                  <h3 className="text-yellow-300 font-black text-lg">1. Elige tus asientos</h3>
                  <p className="text-white/90 text-sm sm:text-base">
                    Toca los asientos <span className="text-purple-300 font-bold">morados</span> disponibles.
                    Los <span className="text-red-400 font-bold">rojos</span> ya están reservados u ocupados.
                    Luego pulsa <span className="font-bold text-yellow-200">CONTINUAR AL REGISTRO</span>.
                  </p>
                </div>
              </div>

              <div className="bg-white/10 border border-white/20 rounded-2xl p-4 sm:p-5 flex gap-4 items-start">
                <Clock size={28} className="text-cyan-300 shrink-0 mt-1" />
                <div>
                  <h3 className="text-cyan-300 font-black text-lg">2. Tienes 10 minutos</h3>
                  <p className="text-white/90 text-sm sm:text-base">
                    Al elegir tus asientos quedan reservados por <span className="font-bold">10 minutos</span>.
                    Completa el registro y realiza el pago antes de que termine ese tiempo.
                  </p>
                </div>
              </div>

              <div className="bg-white/10 border border-white/20 rounded-2xl p-4 sm:p-5 flex gap-4 items-start">
                <CreditCard size={28} className="text-pink-300 shrink-0 mt-1" />
                <div>
                  <h3 className="text-pink-300 font-black text-lg">3. Paga y envía el comprobante</h3>
                  <p className="text-white/90 text-sm sm:text-base">
                    Escanea o descarga el QR, deposita el total indicado y copia tu{' '}
                    <span className="font-bold text-yellow-200">código de depósito</span> en la descripción.
                    Después envía el comprobante por WhatsApp para confirmar tus asientos.
                  </p>
                </div>
              </div>

              <NonstopAntiFraude />

              <div className="bg-yellow-400/20 border-2 border-yellow-300/60 rounded-2xl p-4 text-center">
                <p className="text-yellow-200 font-bold text-sm sm:text-base">
                  ¿Todavía tienes dudas? Escríbenos y te ayudamos de inmediato
                </p>
                <a
                  href={`https://wa.me/${whatsappPagos}?text=${encodeURIComponent('Hola, necesito ayuda con mi reserva de Non Stop Madness')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-2 bg-[#25D366] text-white font-black px-6 py-3 rounded-xl hover:scale-105 transition-all"
                >
                  <MessageCircle size={20} />
                  AYUDA POR WHATSAPP
                </a>
              </div>

              <button
                onClick={closeHelp}
                className="w-full bg-gradient-to-r from-yellow-400 via-pink-500 to-cyan-400 text-slate-950 font-black px-6 py-4 rounded-xl hover:scale-[1.02] transition-all"
              >
                ENTENDIDO
              </button>
            </div>
          </div>
        </div>
      )}
    </NonstopHelpContext.Provider>
  );
}
