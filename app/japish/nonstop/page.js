'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { MapPin, Calendar, ArrowRight, Users, Sparkles, PartyPopper, Wifi, Bus } from 'lucide-react';

// Precio único por asiento en Bs. (sincronizado con configuracion.precio_asiento)
const PRECIO_ASIENTO = 250;
const BUS_POR_DEFECTO = 'bus-001';

export default function NonStopMadness() {
  const router = useRouter();
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [occupiedSeats, setOccupiedSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busSeleccionado, setBusSeleccionado] = useState(BUS_POR_DEFECTO);
  const [buses, setBuses] = useState([]);
  const precioAsiento = PRECIO_ASIENTO;

  // Cargar buses activos (soporte multi-bus sin afectar al primero)
  useEffect(() => {
    let cancelado = false;
    async function cargarBuses() {
      try {
        const { obtenerBuses } = await import('@/lib/database-nonstop');
        const lista = await obtenerBuses();
        if (cancelado) return;

        const activos = lista && lista.length > 0 ? lista : [{ codigo: BUS_POR_DEFECTO, nombre: 'Bus 1 - Non Stop Madness' }];
        setBuses(activos);

        const busEnUrl = new URLSearchParams(window.location.search).get('bus');
        if (busEnUrl && activos.some(b => b.codigo === busEnUrl)) {
          setBusSeleccionado(busEnUrl);
        } else if (!activos.some(b => b.codigo === BUS_POR_DEFECTO)) {
          setBusSeleccionado(activos[0].codigo);
        }
      } catch (error) {
        console.error('Error cargando buses:', error);
      }
    }
    cargarBuses();
    return () => { cancelado = true; };
  }, []);

  // Cargar asientos ocupados del bus seleccionado desde Supabase
  useEffect(() => {
    let cancelado = false;
    async function cargarAsientosOcupados() {
      try {
        const { obtenerAsientosNoDisponibles, expirarReservasVencidas } = await import('@/lib/database-nonstop');

        // IMPORTANTE: Expirar reservas vencidas ANTES de cargar los asientos
        await expirarReservasVencidas();

        const asientosNoDisponibles = await obtenerAsientosNoDisponibles(busSeleccionado);
        if (!cancelado) setOccupiedSeats(asientosNoDisponibles);
      } catch (error) {
        console.error('Error cargando asientos:', error);
        if (!cancelado) setOccupiedSeats([]);
      } finally {
        if (!cancelado) setLoading(false);
      }
    }

    setLoading(true);
    setSelectedSeats([]);
    cargarAsientosOcupados();

    // Recargar cada 30 segundos para mantener actualizado
    const interval = setInterval(cargarAsientosOcupados, 30000);
    return () => {
      cancelado = true;
      clearInterval(interval);
    };
  }, [busSeleccionado]);
  
  const isSeatOccupied = (seatId) => occupiedSeats.includes(seatId);
  const isSeatSelected = (seatId) => selectedSeats.includes(seatId);
  
  const toggleSeat = (seatId) => {
    if (isSeatOccupied(seatId)) return;
    
    if (isSeatSelected(seatId)) {
      setSelectedSeats(selectedSeats.filter(s => s !== seatId));
    } else {
      setSelectedSeats([...selectedSeats, seatId]);
    }
  };
  
  const getSeatClass = (seatId) => {
    if (isSeatOccupied(seatId)) {
      return 'bg-red-500/30 border-red-500 cursor-not-allowed opacity-60';
    }
    if (isSeatSelected(seatId)) {
      return 'bg-gradient-to-br from-yellow-400 to-orange-500 border-yellow-300 shadow-lg shadow-yellow-500/50 scale-110';
    }
    return 'bg-purple-900/30 border-purple-400 hover:bg-purple-700/50 hover:border-yellow-400 hover:scale-105';
  };
  
  const totalPrice = selectedSeats.length * precioAsiento;
  
  const handleContinue = () => {
    if (selectedSeats.length > 0) {
      // Navegación client-side para no recargar la página ni cortar la música
      const seatsParam = selectedSeats.join(',');
      router.push(`/japish/nonstop/registro?seats=${seatsParam}&bus=${busSeleccionado}`);
    }
  };
  
  return (
    <div className="min-h-screen">
      
      {/* Header con animación */}
      <header className="relative overflow-hidden border-b-4 border-yellow-300/90">
        <div className="absolute inset-0 bg-[linear-gradient(120deg,rgba(250,204,21,0.25),rgba(244,114,182,0.18),rgba(168,85,247,0.25),rgba(34,211,238,0.15))]"></div>
        <div className="absolute -top-10 -left-10 w-44 h-44 bg-yellow-300/20 rounded-full blur-3xl"></div>
        <div className="absolute top-0 right-10 w-52 h-52 bg-fuchsia-400/20 rounded-full blur-3xl"></div>
        
        <div className="relative container mx-auto px-4 py-8 md:py-10">
          <div className="text-center">
            {/* Badge del evento */}
            <div className="inline-flex items-center gap-2 bg-yellow-300 text-purple-900 font-black px-4 md:px-6 py-3 rounded-full mb-4 shadow-[0_0_30px_rgba(253,224,71,0.35)]">
              <Sparkles size={20} />
              <span className="text-sm md:text-lg tracking-wide">GRUPO PARTICULAR / PRIVADO</span>
              <Sparkles size={20} />
            </div>
            
            {/* Título principal */}
            <h1 className="text-4xl sm:text-5xl md:text-7xl font-black mb-4 leading-tight">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 via-pink-200 to-cyan-200 drop-shadow-[0_4px_18px_rgba(236,72,153,0.35)]">
                BUSES PARA LA NONSTOP THE MADNESS
              </span>
            </h1>
            <p className="text-pink-100/90 font-semibold text-sm sm:text-base md:text-lg mb-5">
              La fiesta empieza antes de llegar a Cochitaaa!!!
            </p>
            
            {/* Subtítulo */}
            <div className="flex flex-wrap justify-center items-center gap-3 md:gap-6 text-white text-sm sm:text-base md:text-xl">
              <div className="flex items-center gap-2 bg-black/25 border border-white/15 rounded-full px-4 py-2 backdrop-blur-sm">
                <MapPin className="text-yellow-300" size={20} />
                <span className="font-bold">La Paz → Cochabamba</span>
              </div>
              <div className="flex items-center gap-2 bg-red-500/25 border border-red-300/50 rounded-full px-4 py-2 backdrop-blur-sm">
                <ArrowRight className="text-red-200" size={20} />
                <span className="font-black">SOLO DE IDA • SIN REGRESO</span>
              </div>
              <div className="flex items-center gap-2 bg-black/25 border border-white/15 rounded-full px-4 py-2 backdrop-blur-sm">
                <Calendar className="text-pink-300" size={20} />
                <span className="font-bold">Salida 23:00 • 5 FEB 2027</span>
              </div>
              <div className="flex items-center gap-2 bg-black/25 border border-white/15 rounded-full px-4 py-2 backdrop-blur-sm">
                <PartyPopper className="text-cyan-300" size={20} />
                <span className="font-bold">Bus Fiesta 3 filas + ambiente fiesta</span>
              </div>
              <div className="flex items-center gap-2 bg-green-500/20 border border-green-300/50 rounded-full px-4 py-2 backdrop-blur-sm">
                <Wifi className="text-green-300" size={20} />
                <span className="font-bold">WiFi gratis real (lives / conectado)</span>
              </div>
            </div>
          </div>
        </div>
      </header>
      
      {/* Contenido principal */}
      <div className="container mx-auto px-4 py-12">
        
        {/* Detalles del viaje */}
        <div className="max-w-6xl mx-auto mb-8">
          <div className="bg-gradient-to-r from-yellow-400 via-fuchsia-500 to-cyan-400 p-1 rounded-2xl shadow-[0_0_35px_rgba(236,72,153,0.25)]">
            <div className="bg-gray-950/90 rounded-2xl p-4 sm:p-6 backdrop-blur-sm">
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 text-center">
                <div className="bg-white/5 rounded-xl p-3 border border-white/10">
                  <div className="text-yellow-300 font-bold text-xs sm:text-sm mb-1">ORIGEN</div>
                  <div className="text-white text-xl sm:text-2xl font-black">La Paz</div>
                </div>
                <div className="bg-white/5 rounded-xl p-3 border border-white/10">
                  <div className="text-pink-300 font-bold text-xs sm:text-sm mb-1">DESTINO</div>
                  <div className="text-white text-xl sm:text-2xl font-black">Cochabamba</div>
                </div>
                <div className="bg-red-500/15 rounded-xl p-3 border border-red-400/50">
                  <div className="text-red-300 font-bold text-xs sm:text-sm mb-1">TIPO DE VIAJE</div>
                  <div className="text-white text-lg sm:text-xl font-black">SOLO DE IDA (sin vuelta)</div>
                </div>
                <div className="bg-white/5 rounded-xl p-3 border border-white/10">
                  <div className="text-cyan-300 font-bold text-xs sm:text-sm mb-1">DURACIÓN</div>
                  <div className="text-white text-xl sm:text-2xl font-black">8 horas</div>
                </div>
                <div className="bg-green-500/15 rounded-xl p-3 border border-green-400/50">
                  <div className="text-green-300 font-bold text-xs sm:text-sm mb-1">WIFI A BORDO</div>
                  <div className="text-white text-lg sm:text-xl font-black">Gratis real (lives / conexión)</div>
                </div>
                <div className="bg-white/5 rounded-xl p-3 border border-white/10">
                  <div className="text-lime-300 font-bold text-xs sm:text-sm mb-1">PRECIO POR ASIENTO</div>
                  <div className="text-white text-xl sm:text-2xl font-black">Bs. {precioAsiento}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Selector de bus (aparece automáticamente cuando hay más de un bus activo) */}
        {buses.length > 1 && (
          <div className="max-w-6xl mx-auto mb-8">
            <div className="bg-gray-950/85 backdrop-blur-sm border-2 border-cyan-300/70 rounded-2xl p-4 sm:p-5 shadow-[0_0_25px_rgba(34,211,238,0.15)]">
              <p className="text-cyan-300 font-black text-sm sm:text-base mb-3 flex items-center justify-center gap-2">
                <Bus size={20} />
                ELIGE TU BUS ({buses.length} disponibles)
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                {buses.map(bus => (
                  <button
                    key={bus.codigo}
                    type="button"
                    onClick={() => setBusSeleccionado(bus.codigo)}
                    className={`px-5 py-3 rounded-xl font-black border-2 transition-all text-sm sm:text-base ${
                      busSeleccionado === bus.codigo
                        ? 'bg-gradient-to-r from-yellow-400 to-orange-500 text-slate-950 border-yellow-300 scale-105 shadow-lg shadow-yellow-500/30'
                        : 'bg-white/10 text-white border-white/25 hover:bg-white/20'
                    }`}
                  >
                    🚌 {bus.nombre || bus.codigo}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Leyenda */}
        <div className="max-w-6xl mx-auto mb-8">
          <div className="bg-gray-950/75 backdrop-blur-sm border-2 border-yellow-300/70 rounded-2xl p-4 sm:p-6 shadow-[0_0_30px_rgba(250,204,21,0.12)]">
            <h3 className="text-yellow-300 font-black text-lg sm:text-xl mb-4 text-center">
              LEYENDA DE ASIENTOS
            </h3>
            <div className="flex flex-wrap justify-center gap-4 sm:gap-8">
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="w-9 h-9 sm:w-12 sm:h-12 bg-purple-900/30 border-2 border-purple-400 rounded-lg"></div>
                <span className="text-white font-bold text-sm sm:text-base">DISPONIBLE</span>
              </div>
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="w-9 h-9 sm:w-12 sm:h-12 bg-gradient-to-br from-yellow-400 to-orange-500 border-2 border-yellow-300 rounded-lg"></div>
                <span className="text-white font-bold text-sm sm:text-base">SELECCIONADO</span>
              </div>
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="w-9 h-9 sm:w-12 sm:h-12 bg-red-500/30 border-2 border-red-500 rounded-lg opacity-60"></div>
                <span className="text-white font-bold text-sm sm:text-base">OCUPADO</span>
              </div>
            </div>
          </div>
        </div>
        
        {/* Bus de dos pisos */}
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-6 md:gap-8">
          
          {/* PISO ALTO (PA) */}
          <div className="bg-gradient-to-br from-violet-500 via-fuchsia-500 to-orange-500 p-1 rounded-3xl shadow-[0_0_35px_rgba(168,85,247,0.2)]">
            <div className="bg-gray-950/90 rounded-3xl p-4 sm:p-6">
              <div className="text-center mb-6">
                <h2 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-pink-300 mb-2">
                  🔝 PISO ALTO
                </h2>
                <p className="text-yellow-400 font-bold">LEITO - Asientos Reclinables</p>
              </div>
              
              <div className="overflow-x-auto pb-1">
                <div className="space-y-2 min-w-max pr-1">
                {/* Filas 1-11: Lado izquierdo (2 asientos) + PASILLO + Lado derecho */}
                {Array.from({ length: 11 }).map((_, row) => (
                  <div key={row} className="flex items-center gap-2">
                    {/* Número de fila */}
                    <div className="w-5 sm:w-7 md:w-8 text-yellow-300 font-bold text-center text-[11px] sm:text-sm">{row + 1}</div>
                    
                    {/* Lado izquierdo: 2 asientos (A, B) */}
                    {['A', 'B'].map(letter => {
                      const seatId = `PA-${row + 1}${letter}`;
                      return (
                        <button
                          key={seatId}
                          onClick={() => toggleSeat(seatId)}
                          disabled={isSeatOccupied(seatId)}
                          className={`w-16 h-12 rounded-lg border-2 font-bold text-white transition-all duration-200 ${getSeatClass(seatId)}`}
                        >
                          {letter}
                        </button>
                      );
                    })}
                    
                    {/* PASILLO */}
                    <div className="w-4 sm:w-6 md:w-8 border-l-2 border-r-2 border-dashed border-purple-400/30 h-9 sm:h-10 md:h-12 flex items-center justify-center flex-shrink-0">
                      <div className="w-1 h-full bg-purple-400/20"></div>
                    </div>
                    
                    {/* Lado derecho: Solo fila 1 tiene asiento C aislado */}
                    {row === 0 ? (
                      <button
                        onClick={() => toggleSeat('PA-1C')}
                        disabled={isSeatOccupied('PA-1C')}
                        className={`w-10 h-9 sm:w-14 sm:h-11 md:w-16 md:h-12 rounded-md sm:rounded-lg border-2 font-bold text-white text-[11px] sm:text-sm md:text-base transition-all duration-200 ${getSeatClass('PA-1C')}`}
                      >
                        C
                      </button>
                    ) : row === 1 ? (
                      /* Fila 2: ESCALERAS */
                      <div className="w-10 h-9 sm:w-14 sm:h-11 md:w-16 md:h-12 bg-yellow-400/20 border-2 border-yellow-400 border-dashed rounded-md sm:rounded-lg flex items-center justify-center">
                        <span className="text-yellow-400 font-black text-[10px] sm:text-xs">🪜</span>
                      </div>
                    ) : (
                      /* Filas 3-11: Asientos individuales (C) */
                      <button
                        onClick={() => toggleSeat(`PA-${row + 1}C`)}
                        disabled={isSeatOccupied(`PA-${row + 1}C`)}
                        className={`w-10 h-9 sm:w-14 sm:h-11 md:w-16 md:h-12 rounded-md sm:rounded-lg border-2 font-bold text-white text-[11px] sm:text-sm md:text-base transition-all duration-200 ${getSeatClass(`PA-${row + 1}C`)}`}
                      >
                        C
                      </button>
                    )}
                  </div>
                ))}
                </div>
              </div>
              
              <div className="mt-4 text-center">
                <p className="text-purple-300 text-xs">
                  Total: 11x2 (izq) + 1 aislado + 9 continuos (der) = 32 asientos
                </p>
              </div>
            </div>
          </div>
          
          {/* PLANTA BAJA (PB) */}
          <div className="bg-gradient-to-br from-cyan-500 via-emerald-500 to-lime-400 p-1 rounded-3xl shadow-[0_0_35px_rgba(34,211,238,0.18)]">
            <div className="bg-gray-950/90 rounded-3xl p-4 sm:p-6">
              <div className="text-center mb-6">
                <h2 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-green-300 to-lime-300 mb-2">
                  ⬇️ PLANTA BAJA
                </h2>
                <p className="text-green-400 font-bold">LEITO - Asientos Reclinables</p>
              </div>
              
              {/* Conductor */}
              <div className="mb-6">
                <div className="bg-yellow-400/20 border-2 border-yellow-400 rounded-xl py-3 px-4 text-center">
                  <span className="text-yellow-400 font-black text-lg">🚗 CONDUCTOR</span>
                </div>
              </div>
              
              {/* Layout: Lado izquierdo (4x2) + PASILLO + Lado derecho (4x1) */}
              <div className="space-y-2">
                {Array.from({ length: 4 }).map((_, row) => (
                  <div key={row} className="flex items-center gap-2">
                    {/* Número de fila */}
                    <div className="w-5 sm:w-7 md:w-8 text-green-300 font-bold text-center text-[11px] sm:text-sm">{row + 1}</div>
                    
                    {/* Lado izquierdo: 2 asientos (A, B) */}
                    {['A', 'B'].map(letter => {
                      const seatId = `PB-${row + 1}${letter}`;
                      return (
                        <button
                          key={seatId}
                          onClick={() => toggleSeat(seatId)}
                          disabled={isSeatOccupied(seatId)}
                          className={`w-10 h-9 sm:w-14 sm:h-11 md:w-16 md:h-12 rounded-md sm:rounded-lg border-2 font-bold text-white text-[11px] sm:text-sm md:text-base transition-all duration-200 ${getSeatClass(seatId)}`}
                        >
                          {letter}
                        </button>
                      );
                    })}
                    
                    {/* PASILLO */}
                    <div className="w-4 sm:w-6 md:w-8 border-l-2 border-r-2 border-dashed border-green-400/30 h-9 sm:h-10 md:h-12 flex items-center justify-center flex-shrink-0">
                      <div className="w-1 h-full bg-green-400/20"></div>
                    </div>
                    
                    {/* Lado derecho: 1 asiento (C) */}
                    {['C'].map(letter => {
                      const seatId = `PB-${row + 1}${letter}`;
                      return (
                        <button
                          key={seatId}
                          onClick={() => toggleSeat(seatId)}
                          disabled={isSeatOccupied(seatId)}
                          className={`w-10 h-9 sm:w-14 sm:h-11 md:w-16 md:h-12 rounded-md sm:rounded-lg border-2 font-bold text-white text-[11px] sm:text-sm md:text-base transition-all duration-200 ${getSeatClass(seatId)}`}
                        >
                          {letter}
                        </button>
                      );
                    })}
                  </div>
                ))}
                </div>
              
              <div className="mt-4 text-center">
                <p className="text-green-300 text-xs">
                  Total: 4x2 (izq) + 4x1 (der) = 12 asientos
                </p>
              </div>
            </div>
          </div>
        </div>
        
        {/* Panel de resumen y botón de continuar */}
        {selectedSeats.length > 0 && (
          <div className="max-w-6xl mx-auto mt-8">
            <div className="bg-gradient-to-r from-yellow-300 via-fuchsia-400 to-cyan-300 p-1 rounded-2xl shadow-[0_0_30px_rgba(236,72,153,0.25)]">
              <div className="bg-gray-950/95 rounded-2xl p-4 sm:p-6">
                <div className="grid md:grid-cols-2 gap-6 items-center">
                  <div>
                    <h3 className="text-yellow-300 font-black text-lg sm:text-xl mb-3">
                      ASIENTOS SELECCIONADOS
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedSeats.map(seat => (
                        <span key={seat} className="bg-gradient-to-r from-yellow-300 to-orange-400 text-gray-900 font-black px-3 sm:px-4 py-2 rounded-lg text-sm sm:text-base">
                          {seat}
                        </span>
                      ))}
                    </div>
                    <div className="mt-4 text-white">
                      <p className="text-sm opacity-80">Cantidad de pasajeros</p>
                      <p className="text-3xl font-black text-yellow-300">{selectedSeats.length}</p>
                    </div>
                  </div>
                  
                  <div className="text-left md:text-right">
                    <p className="text-pink-300 font-bold mb-2">TOTAL A PAGAR</p>
                    <p className="text-4xl sm:text-5xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 to-pink-300 mb-4">
                      Bs. {totalPrice}
                    </p>
                    
                    <button
                      onClick={handleContinue}
                      className="w-full md:w-auto bg-gradient-to-r from-yellow-400 via-pink-500 to-cyan-400 text-slate-950 font-black text-lg sm:text-xl px-6 sm:px-8 py-4 rounded-xl hover:scale-[1.02] transition-all shadow-lg shadow-pink-500/40 flex items-center justify-center gap-3 md:ml-auto"
                    >
                      CONTINUAR AL REGISTRO
                      <ArrowRight size={24} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
        
        {/* Mensaje si no hay asientos seleccionados */}
        {selectedSeats.length === 0 && (
          <div className="max-w-6xl mx-auto mt-8">
            <div className="bg-black/25 border-2 border-fuchsia-300/40 rounded-2xl p-6 sm:p-8 text-center backdrop-blur-sm">
              <Users size={48} className="text-yellow-300 mx-auto mb-4" />
              <p className="text-white font-bold text-lg sm:text-xl">
                Selecciona tus asientos para continuar
              </p>
              <p className="text-pink-100/90 mt-2 text-sm sm:text-base">
                Toca los asientos disponibles y arma tu grupo para la fiesta
              </p>
            </div>
          </div>
        )}

      </div>

      {/* Footer */}
      <footer className="border-t-4 border-yellow-300/80 bg-black/40 backdrop-blur-sm py-6 mt-12">
        <div className="container mx-auto px-4 text-center">
          <p className="text-white font-bold">
            🎉 NON STOP MADNESS - La Paz → Cochabamba 🎉
          </p>
          <p className="text-pink-200/80 text-sm mt-2">
            Bus Fiesta 3 filas | Viaje SOLO DE IDA (sin regreso) | WiFi gratis real para lives y conexión
          </p>
        </div>
      </footer>

    </div>
  );
}