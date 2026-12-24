'use client';

import { ShieldAlert } from 'lucide-react';

export default function NonstopAntiFraude({ compact = false }) {
  if (compact) {
    return (
      <div className="bg-red-500/15 border-2 border-red-400/60 rounded-xl p-3 sm:p-4 text-center">
        <p className="text-red-200 text-xs sm:text-sm font-bold flex items-center justify-center gap-2">
          <ShieldAlert size={18} className="text-red-400 shrink-0" />
          <span>
            🛡️ <span className="text-white font-black">EVITA ESTAFAS:</span> el QR debe estar a nombre de{' '}
            <span className="text-yellow-300 font-black">Michael Brayan Mamani Cruz</span> (cuenta{' '}
            <span className="text-yellow-300 font-black">Yape</span>). Si tiene otros datos, es falso.
          </span>
        </p>
      </div>
    );
  }

  return (
    <div className="bg-red-500/20 border-2 border-red-400 rounded-2xl p-4 sm:p-5 text-center shadow-[0_0_25px_rgba(239,68,68,0.2)]">
      <div className="flex items-center justify-center gap-2 text-red-300 font-black text-base sm:text-lg mb-2">
        <ShieldAlert size={24} className="shrink-0" />
        ⚠️ ¡EVITA ESTAFAS! VERIFICA TU QR ANTES DE PAGAR
      </div>
      <p className="text-white text-sm sm:text-base leading-relaxed">
        El QR que descargues debe estar a nombre de{' '}
        <span className="text-yellow-300 font-black">“Michael Brayan Mamani Cruz”</span>{' '}
        y corresponder a una cuenta <span className="text-yellow-300 font-black">Yape</span>.
      </p>
      <p className="text-red-200 font-bold text-sm sm:text-base mt-2">
        Si el QR muestra otros datos, es un QR falso: <span className="text-white font-black">NO realices el pago</span> y evita estafas.
      </p>
    </div>
  );
}
