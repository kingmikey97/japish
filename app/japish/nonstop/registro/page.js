'use client';

import { useState, useEffect, use } from 'react';
import { X, Download, CheckCircle, AlertCircle, Sparkles, PartyPopper, HelpCircle, Wifi, ArrowRight, ShieldCheck } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useNonstopHelp } from '@/components/NonstopHelp';
import NonstopAntiFraude from '@/components/NonstopAntiFraude';

// Precio único por asiento en Bs. (sincronizado con configuracion.precio_asiento)
const PRECIO_ASIENTO = 250;
const BUS_POR_DEFECTO = 'bus-001';

export default function RegistroNonStop({ searchParams }) {
  const router = useRouter();
  
  // Los asientos seleccionados vienen como parámetro de URL
  // Ejemplo: /japish/nonstop/registro?seats=PB-1A,PA-3C&bus=bus-001
  // En Next.js 15+, searchParams es una Promise que debe ser unwrapped
  const params = use(searchParams);
  const selectedSeats = params?.seats?.split(',').filter(Boolean) || [];
  const busSeleccionado = params?.bus || BUS_POR_DEFECTO;
  const precioAsiento = PRECIO_ASIENTO;
  
  const [formData, setFormData] = useState({});
  const [bebidaPreferida, setBebidaPreferida] = useState('');
  const [codigoDeposito, setCodigoDeposito] = useState('');
  const [aceptaTerminos, setAceptaTerminos] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  
  // Generar código de depósito al cargar - SOLO UNA VEZ
  useEffect(() => {
    if (selectedSeats.length > 0 && !codigoDeposito) {
      const codigo = generarCodigoDeposito(selectedSeats, busSeleccionado);
      setCodigoDeposito(codigo);
      
      // Inicializar formData con campos vacíos para cada asiento
      const initialData = {};
      selectedSeats.forEach(seat => {
        initialData[seat] = {
          nombreCompleto: '',
          carnetIdentidad: '',
          whatsapp: ''
        };
      });
      setFormData(initialData);
    }
  }, [selectedSeats.length]); // Solo depende de la cantidad de asientos
  
  // Generar código alfanumérico de 4 caracteres
  const generarCodigoAleatorio = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let codigo = '';
    for (let i = 0; i < 4; i++) {
      codigo += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return codigo.toLowerCase();
  };
  
  // Generar código completo: nstm-[asientos]-[random] (nstm-[bus]-[asientos]-[random] para buses adicionales)
  const generarCodigoDeposito = (seats, busId = BUS_POR_DEFECTO) => {
    const asientosStr = seats.map(s => s.toLowerCase()).join('%');
    const codigoRandom = generarCodigoAleatorio();
    // El primer bus mantiene su formato original; los nuevos incluyen el bus para evitar colisiones
    return busId === BUS_POR_DEFECTO
      ? `nstm-${asientosStr}-${codigoRandom}`
      : `nstm-${busId}-${asientosStr}-${codigoRandom}`;
  };
  
  // Manejar cambios en los inputs
  const handleInputChange = (seat, field, value) => {
    setFormData(prev => ({
      ...prev,
      [seat]: {
        ...prev[seat],
        [field]: value
      }
    }));
    
    // Limpiar error del campo
    if (errors[`${seat}-${field}`]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[`${seat}-${field}`];
        return newErrors;
      });
    }
  };
  
  // Validar formulario
  const validarFormulario = () => {
    const newErrors = {};
    
    selectedSeats.forEach(seat => {
      const data = formData[seat];
      
      if (!data.nombreCompleto.trim()) {
        newErrors[`${seat}-nombreCompleto`] = 'Campo requerido';
      }
      
      if (!data.carnetIdentidad.trim()) {
        newErrors[`${seat}-carnetIdentidad`] = 'Campo requerido';
      }
      
      if (!data.whatsapp.trim()) {
        newErrors[`${seat}-whatsapp`] = 'Campo requerido';
      } else if (!/^\d{8,15}$/.test(data.whatsapp.replace(/\s/g, ''))) {
        newErrors[`${seat}-whatsapp`] = 'Número inválido';
      }
    });
    
    if (!bebidaPreferida) {
      newErrors['bebida'] = 'Selecciona una bebida';
    }

    if (!aceptaTerminos) {
      newErrors['terminos'] = 'Debes leer y aceptar los términos y condiciones para realizar la compra';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  // Enviar formulario
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (validarFormulario()) {
      setLoading(true);
      
      try {
        // Importar función de base de datos
        const { crearReserva } = await import('@/lib/database-nonstop');
        
        // Preparar datos de pasajeros
        const pasajeros = selectedSeats.map(seat => ({
          asiento: seat,
          nombreCompleto: formData[seat].nombreCompleto,
          carnetIdentidad: formData[seat].carnetIdentidad,
          whatsapp: formData[seat].whatsapp
        }));
        
        // Calcular total
        const totalPagar = selectedSeats.length * precioAsiento;
        
        // Guardar en Supabase (asociado al bus elegido)
        const resultado = await crearReserva({
          busId: busSeleccionado,
          asientos: selectedSeats,
          codigoDeposito,
          bebidaPreferida,
          pasajeros,
          totalPagar
        });
        
        if (resultado.success) {
          // Mostrar modal con QR
          setShowQRModal(true);
        } else {
          alert('Error al crear la reserva: ' + resultado.error);
        }
        
      } catch (error) {
        console.error('Error:', error);
        alert('Error al procesar la reserva. Por favor intenta de nuevo.');
      } finally {
        setLoading(false);
      }
    }
  };
  
  if (selectedSeats.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="bg-gray-950/90 border-2 border-yellow-300/70 rounded-2xl p-8 text-center max-w-md w-full shadow-[0_0_35px_rgba(236,72,153,0.25)]">
          <AlertCircle size={48} className="text-yellow-300 mx-auto mb-4" />
          <h2 className="text-2xl font-black text-white mb-2">No hay asientos seleccionados</h2>
          <p className="text-gray-300 mb-6">Debes seleccionar asientos primero</p>
          <button
            onClick={() => router.push('/japish/nonstop')}
            className="bg-gradient-to-r from-yellow-400 via-pink-500 to-cyan-400 text-slate-950 font-black px-6 py-3 rounded-xl hover:scale-105 transition-all"
          >
            Volver a Selección
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative">

      {/* Header */}
      <header className="border-b-4 border-yellow-300/90 bg-black/35 backdrop-blur-md sticky top-0 z-40">
        <div className="container mx-auto px-4 py-5 sm:py-6">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 bg-yellow-300/15 border border-yellow-300/30 text-yellow-100 font-bold px-3 py-1 rounded-full text-xs sm:text-sm mb-3">
              <Sparkles size={14} />
              <span>Modo fiesta activado</span>
              <Sparkles size={14} />
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 via-pink-200 to-cyan-200">
              REGISTRO DE PASAJEROS
            </h1>
            <p className="text-yellow-200 font-bold mt-2 text-sm sm:text-base">Non Stop Madness | La Paz → Cochabamba</p>
            <div className="flex flex-wrap justify-center gap-2 mt-3 text-xs sm:text-sm">
              <span className="bg-red-500/25 border border-red-400/60 text-red-100 font-black px-3 py-1 rounded-full flex items-center gap-1">
                <ArrowRight size={14} /> SOLO DE IDA (NO INCLUYE REGRESO)
              </span>
              <span className="bg-green-500/20 border border-green-400/60 text-green-100 font-bold px-3 py-1 rounded-full flex items-center gap-1">
                <Wifi size={14} /> WiFi gratis real (lives / conexión)
              </span>
              <span className="bg-white/10 border border-yellow-300/50 text-yellow-200 font-bold px-3 py-1 rounded-full">
                Bs. {precioAsiento} por asiento
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Contenido */}
      <div className="container mx-auto px-4 py-8 sm:py-12">

        {/* Resumen de asientos seleccionados */}
        <div className="max-w-4xl mx-auto mb-8">
          <div className="bg-gradient-to-r from-yellow-400 via-pink-400 to-purple-400 p-1 rounded-2xl">
            <div className="bg-gray-900 rounded-2xl p-6">
              <h2 className="text-yellow-400 font-black text-xl mb-4">ASIENTOS SELECCIONADOS</h2>
              <div className="flex flex-wrap gap-3 mb-4">
                {selectedSeats.map(seat => (
                  <div key={seat} className="bg-gradient-to-r from-yellow-400 to-orange-500 text-gray-900 font-black px-4 py-2 rounded-lg text-lg">
                    {seat}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-white">
                <div>
                  <p className="text-gray-400 text-sm">Cantidad de pasajeros</p>
                  <p className="text-2xl font-black text-yellow-400">{selectedSeats.length}</p>
                </div>
                <div className="text-center">
                  <p className="text-gray-400 text-sm">Bus asignado</p>
                  <p className="text-lg font-black text-cyan-300">{busSeleccionado}</p>
                </div>
                <div className="text-right">
                  <p className="text-gray-400 text-sm">Total a pagar</p>
                  <p className="text-2xl font-black text-pink-400">Bs. {selectedSeats.length * precioAsiento}</p>
                </div>
              </div>
              <p className="text-red-300 text-xs sm:text-sm font-bold mt-3">
                ⚠️ Viaje SOLO DE IDA (La Paz → Cochabamba). El precio NO incluye regreso.
              </p>
            </div>
          </div>
        </div>
        
        {/* Formulario */}
        <form onSubmit={handleSubmit} className="max-w-4xl mx-auto">
          
          {/* Datos por cada asiento */}
          <div className="space-y-6 mb-8">
            {selectedSeats.map((seat, index) => (
              <div key={seat} className="bg-gradient-to-r from-purple-600 to-pink-600 p-1 rounded-2xl">
                <div className="bg-gray-900 rounded-2xl p-6">
                  <h3 className="text-2xl font-black text-yellow-400 mb-4 flex items-center gap-3">
                    <span className="bg-yellow-400 text-gray-900 w-10 h-10 rounded-full flex items-center justify-center">
                      {index + 1}
                    </span>
                    PASAJERO - ASIENTO {seat}
                  </h3>
                  
                  <div className="grid md:grid-cols-3 gap-4">
                    {/* Nombre Completo */}
                    <div>
                      <label className="block text-white font-bold mb-2">
                        Nombre Completo *
                      </label>
                      <input
                        type="text"
                        value={formData[seat]?.nombreCompleto || ''}
                        onChange={(e) => handleInputChange(seat, 'nombreCompleto', e.target.value)}
                        className={`w-full bg-white/10 border-2 ${errors[`${seat}-nombreCompleto`] ? 'border-red-500' : 'border-purple-400'} rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-yellow-400 transition-all`}
                        placeholder="Ej: Juan Pérez López"
                      />
                      {errors[`${seat}-nombreCompleto`] && (
                        <p className="text-red-400 text-sm mt-1">{errors[`${seat}-nombreCompleto`]}</p>
                      )}
                    </div>
                    
                    {/* Carnet de Identidad */}
                    <div>
                      <label className="block text-white font-bold mb-2">
                        Carnet de Identidad *
                      </label>
                      <input
                        type="text"
                        value={formData[seat]?.carnetIdentidad || ''}
                        onChange={(e) => handleInputChange(seat, 'carnetIdentidad', e.target.value)}
                        className={`w-full bg-white/10 border-2 ${errors[`${seat}-carnetIdentidad`] ? 'border-red-500' : 'border-purple-400'} rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-yellow-400 transition-all`}
                        placeholder="Ej: 12345678 LP"
                      />
                      {errors[`${seat}-carnetIdentidad`] && (
                        <p className="text-red-400 text-sm mt-1">{errors[`${seat}-carnetIdentidad`]}</p>
                      )}
                    </div>
                    
                    {/* WhatsApp */}
                    <div>
                      <label className="block text-white font-bold mb-2">
                        Número de WhatsApp *
                      </label>
                      <input
                        type="tel"
                        value={formData[seat]?.whatsapp || ''}
                        onChange={(e) => handleInputChange(seat, 'whatsapp', e.target.value)}
                        className={`w-full bg-white/10 border-2 ${errors[`${seat}-whatsapp`] ? 'border-red-500' : 'border-purple-400'} rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-yellow-400 transition-all`}
                        placeholder="Ej: 77123456"
                      />
                      {errors[`${seat}-whatsapp`] && (
                        <p className="text-red-400 text-sm mt-1">{errors[`${seat}-whatsapp`]}</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          {/* Selección de bebida */}
          <div className="bg-gradient-to-r from-green-600 to-lime-600 p-1 rounded-2xl mb-8">
            <div className="bg-gray-900 rounded-2xl p-6">
              <h3 className="text-2xl font-black text-green-400 mb-4">
                🍹 ¿QUÉ BEBIDA PREFIERES?
              </h3>
              <p className="text-white mb-4">Selecciona tu bebida de cortesía para el viaje</p>
              
              <div className="grid md:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setBebidaPreferida('mojito')}
                  className={`p-6 rounded-xl border-2 transition-all ${
                    bebidaPreferida === 'mojito'
                      ? 'bg-gradient-to-r from-green-400 to-lime-400 border-green-300 scale-105'
                      : 'bg-white/10 border-green-400 hover:bg-white/20'
                  }`}
                >
                  <div className="text-6xl mb-2">🍸</div>
                  <div className={`text-2xl font-black ${bebidaPreferida === 'mojito' ? 'text-gray-900' : 'text-white'}`}>
                    MOJITO
                  </div>
                </button>
                
                <button
                  type="button"
                  onClick={() => setBebidaPreferida('sangria')}
                  className={`p-6 rounded-xl border-2 transition-all ${
                    bebidaPreferida === 'sangria'
                      ? 'bg-gradient-to-r from-red-400 to-pink-400 border-red-300 scale-105'
                      : 'bg-white/10 border-red-400 hover:bg-white/20'
                  }`}
                >
                  <div className="text-6xl mb-2">🍷</div>
                  <div className={`text-2xl font-black ${bebidaPreferida === 'sangria' ? 'text-gray-900' : 'text-white'}`}>
                    SANGRÍA
                  </div>
                </button>
              </div>
              
              {errors['bebida'] && (
                <p className="text-red-400 text-center mt-4 font-bold">{errors['bebida']}</p>
              )}
            </div>
          </div>
          
          {/* Código de depósito */}
          <div className="bg-gradient-to-r from-yellow-400 to-orange-500 p-1 rounded-2xl mb-8">
            <div className="bg-gray-900 rounded-2xl p-6 text-center">
              <h3 className="text-yellow-400 font-black text-xl mb-2">
                CÓDIGO DE DEPÓSITO
              </h3>
              <p className="text-gray-400 text-sm mb-4">
                Incluye este código en la descripción de tu depósito
              </p>
              <div className="bg-black/50 border-2 border-yellow-400 rounded-xl p-4 inline-block">
                <code className="text-3xl md:text-4xl font-black text-yellow-400 tracking-wider">
                  {codigoDeposito}
                </code>
              </div>
              <div className="mt-5 text-left">
                <NonstopAntiFraude compact />
              </div>
            </div>
          </div>
          
          {/* Disclaimer legal y aceptación obligatoria */}
          <div className="bg-gray-950/90 border-2 border-yellow-300/70 rounded-2xl p-5 sm:p-7 mb-8 shadow-[0_0_30px_rgba(250,204,21,0.12)]">
            <h3 className="text-yellow-300 font-black text-xl sm:text-2xl mb-4 flex items-center gap-2">
              <ShieldCheck size={26} />
              TÉRMINOS Y CONDICIONES DEL VIAJE
            </h3>
            <div className="max-h-64 overflow-y-auto pr-2 space-y-3 text-gray-200 text-xs sm:text-sm leading-relaxed">
              <p>
                <strong className="text-white">1. Viaje SOLO DE IDA:</strong> el boleto corresponde
                exclusivamente al trayecto <strong className="text-yellow-200">La Paz → Cochabamba</strong> con
                salida programada el <strong className="text-yellow-200">5 de FEB de 2027 a las 23:00</strong>.
                <strong className="text-red-300"> NO incluye viaje de regreso (vuelta)</strong>, traslados
                adicionales ni hospedaje.
              </p>
              <p>
                <strong className="text-white">2. Precio y servicios incluidos:</strong> Bs.{' '}
                <strong className="text-yellow-200">{precioAsiento}</strong> por asiento/pasajero en{' '}
                <strong className="text-white">Bus Fiesta 3 filas</strong>. Incluye bebida de cortesía
                (mojito o sangría) y <strong className="text-green-300">WiFi gratis real a bordo</strong> para
                mantenerse conectado o realizar lives, sujeto a la cobertura de red móvil existente en la ruta.
              </p>
              <p>
                <strong className="text-white">3. Reserva y pago:</strong> los asientos se mantienen
                reservados por <strong className="text-yellow-200">10 minutos</strong>; vencido ese plazo sin
                pago confirmado se liberan automáticamente. El pago se efectúa vía Yape a nombre de{' '}
                <strong className="text-yellow-200">Michael Brayan Mamani Cruz</strong>, incluyendo el código
                de depósito y enviando el comprobante por WhatsApp. La compra se confirma únicamente tras la
                validación del administrador y <strong className="text-red-300">no es reembolsable</strong> ni
                transferible sin autorización expresa.
              </p>
              <p>
                <strong className="text-white">4. Responsabilidad del pasajero:</strong> presentar documento
                de identidad vigente, puntualidad al embarque, acceso al punto de salida indicado, y respeto de
                las normas de seguridad y convivencia (prohibido fumar, portar sustancias ilícitas o armas, y
                dañar el vehículo). El organizador no se hace responsable por pérdida de pertenencias personales
                ni por interrupciones del servicio de WiFi ajenas a su control.
              </p>
              <p>
                <strong className="text-white">5. Modificaciones y fuerza mayor:</strong> por razones
                operativas, de seguridad o fuerza mayor, el organizador podrá reasignar un bus de su flota
                (Bus Fiesta 3 filas), ajustar horarios o reprogramar el viaje, comunicando cualquier cambio a
                los pasajeros registrados.
              </p>
              <p>
                <strong className="text-white">6. Aceptación:</strong> al marcar la casilla declaro haber
                leído, comprendido y aceptado voluntariamente estos términos, y que los datos personales
                proporcionados son verdaderos y pertenecen a los pasajeros del viaje.
              </p>
            </div>

            <label className={`mt-5 flex items-start gap-3 cursor-pointer rounded-xl p-4 border-2 transition-all ${
              errors['terminos']
                ? 'bg-red-500/15 border-red-500'
                : aceptaTerminos
                  ? 'bg-green-500/15 border-green-400'
                  : 'bg-white/5 border-white/20 hover:border-yellow-300/60'
            }`}>
              <input
                type="checkbox"
                checked={aceptaTerminos}
                onChange={(e) => {
                  setAceptaTerminos(e.target.checked);
                  if (e.target.checked) {
                    setErrors(prev => {
                      const newErrors = { ...prev };
                      delete newErrors['terminos'];
                      return newErrors;
                    });
                  }
                }}
                className="mt-1 w-5 h-5 accent-yellow-400 flex-shrink-0 cursor-pointer"
              />
              <span className="text-white font-bold text-sm sm:text-base">
                He leído y <span className="text-yellow-300">ACEPTO</span> los términos y condiciones del viaje
                (SOLO DE IDA, sin regreso) y el disclaimer legal descrito anteriormente.
              </span>
            </label>
            {errors['terminos'] && (
              <p className="text-red-400 text-sm font-bold mt-2 text-center">{errors['terminos']}</p>
            )}
          </div>

          {/* Botón enviar */}
          <button
            type="submit"
            disabled={loading}
            className={`w-full bg-gradient-to-r from-yellow-400 via-pink-500 to-purple-500 text-white font-black text-2xl py-6 rounded-2xl transition-all shadow-lg shadow-pink-500/50 flex items-center justify-center gap-3 ${
              loading ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105'
            }`}
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
                PROCESANDO...
              </>
            ) : (
              <>
                <CheckCircle size={32} />
                CONFIRMAR Y VER QR DE PAGO
              </>
            )}
          </button>
          
        </form>
        
      </div>
      
      {/* Modal de QR */}
      {showQRModal && (
        <QRModal
          codigoDeposito={codigoDeposito}
          selectedSeats={selectedSeats}
          formData={formData}
          bebidaPreferida={bebidaPreferida}
          onClose={() => setShowQRModal(false)}
        />
      )}
      
    </div>
  );
}

// Componente del Modal de QR
function QRModal({ codigoDeposito, selectedSeats, formData, bebidaPreferida, onClose }) {
  const router = useRouter();
  const { openHelp } = useNonstopHelp();
  const [qrUrl, setQrUrl] = useState('');
  const [whatsappPagos, setWhatsappPagos] = useState('59164256727');
  const precioAsiento = PRECIO_ASIENTO;
  const [loading, setLoading] = useState(true);
  const [aceptado, setAceptado] = useState(false);

  const cerrarModal = () => {
    onClose();
    // Navegación client-side para no cortar la música
    router.push('/japish/nonstop');
  };
  
  // Cargar configuración desde Supabase
  useEffect(() => {
    async function cargarConfiguracion() {
      try {
        const { obtenerConfiguracion } = await import('@/lib/database-nonstop');
        const config = await obtenerConfiguracion();
        
        if (config) {
          setQrUrl(config.qr_pago_url || '');
          setWhatsappPagos(config.whatsapp_pagos || '59164256727');
        }
      } catch (error) {
        console.error('Error cargando configuración:', error);
      } finally {
        setLoading(false);
      }
    }
    
    cargarConfiguracion();
  }, []);
  
  const totalPagar = selectedSeats.length * precioAsiento;
  
  const descargarQR = async () => {
    if (!qrUrl) {
      alert('QR no disponible');
      return;
    }
    try {
      // Descarga real del archivo (funciona también con URLs de Supabase Storage)
      const response = await fetch(qrUrl);
      if (!response.ok) throw new Error('No se pudo descargar el QR');
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = 'qr-yape-nonstop-madness.png';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(objectUrl);
    } catch (error) {
      console.error('Error descargando QR:', error);
      const link = document.createElement('a');
      link.href = qrUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };
  
  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-gradient-to-br from-purple-900 via-pink-900 to-indigo-900 rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-white/10 shadow-[0_0_50px_rgba(236,72,153,0.25)]">
        
        {/* Header del modal */}
        <div className="sticky top-0 bg-gradient-to-r from-yellow-400 via-pink-400 to-orange-400 p-5 sm:p-6 rounded-t-3xl flex items-center justify-between z-10">
          <h2 className="text-2xl sm:text-3xl font-black text-gray-900">¡RESERVA CONFIRMADA!</h2>
          <button
            onClick={cerrarModal}
            className="w-10 h-10 bg-gray-900 rounded-full flex items-center justify-center hover:scale-110 transition-all"
            title="Cerrar y volver a inicio"
          >
            <X size={24} className="text-white" />
          </button>
        </div>
        
        {loading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-white mx-auto mb-4"></div>
            <p className="text-white">Cargando información...</p>
          </div>
        ) : (
          <div className="p-8">
            
            {/* QR y botón de descarga */}
            <div className="bg-white rounded-2xl p-8 mb-8 text-center">
              <h3 className="text-2xl font-black text-gray-900 mb-4">ESCANEA PARA PAGAR</h3>
              
              {/* Imagen del QR desde Supabase */}
              {qrUrl ? (
                <div className="mb-4">
                  <img 
                    src={qrUrl} 
                    alt="QR de Pago" 
                    className="w-64 h-64 mx-auto rounded-xl object-contain"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.nextSibling.style.display = 'flex';
                    }}
                  />
                  <div className="bg-gray-200 w-64 h-64 mx-auto rounded-xl hidden items-center justify-center">
                    <p className="text-gray-600 font-bold text-center px-4">Error cargando QR<br/>Contacta con soporte</p>
                  </div>
                </div>
              ) : (
                <div className="bg-gray-200 w-64 h-64 mx-auto rounded-xl flex items-center justify-center mb-4">
                  <p className="text-gray-600 font-bold text-center px-4">QR no configurado<br/>Contacta con soporte</p>
                </div>
              )}
              
              <button
                onClick={descargarQR}
                disabled={!qrUrl}
                className={`bg-gradient-to-r from-green-500 to-lime-500 text-white font-black px-6 py-3 rounded-xl flex items-center gap-2 mx-auto transition-all ${
                  qrUrl ? 'hover:scale-105' : 'opacity-50 cursor-not-allowed'
                }`}
              >
                <Download size={20} />
                DESCARGAR QR
              </button>
            </div>

            {aceptado && (
              <div className="mb-8 bg-gradient-to-r from-emerald-500/20 via-lime-400/15 to-cyan-400/20 border-2 border-emerald-300/60 rounded-2xl p-6 text-center animate-fade-in shadow-[0_0_30px_rgba(74,222,128,0.2)]">
                <div className="flex justify-center gap-2 mb-3 text-yellow-200">
                  <Sparkles size={28} className="animate-bounce" />
                  <PartyPopper size={32} className="animate-pulse" />
                  <Sparkles size={28} className="animate-bounce" />
                </div>
                <p className="text-2xl sm:text-3xl font-black text-white mb-2">¡Gracias por tu reserva!</p>
                <p className="text-emerald-100 font-semibold">
                  Ya tienes tu QR. Envía el comprobante por WhatsApp para confirmar tus asientos.
                </p>
              </div>
            )}
            
            {/* Instrucciones */}
            <div className="bg-yellow-400/20 border-2 border-yellow-400 rounded-2xl p-6 mb-8">
              <h3 className="text-yellow-400 font-black text-xl mb-4">📱 INSTRUCCIONES DE PAGO</h3>
              <p className="text-red-200 font-black text-sm sm:text-base mb-3 bg-red-500/20 border border-red-400/50 rounded-lg px-3 py-2">
                ⚠️ Viaje SOLO DE IDA (La Paz → Cochabamba, sin regreso) • Bs. {precioAsiento} por asiento •
                Bus Fiesta 3 filas con WiFi gratis real
              </p>
              <ol className="text-white space-y-2 list-decimal list-inside">
                <li className="font-bold">Realiza el depósito de <span className="text-yellow-400">Bs. {totalPagar}</span></li>
                <li className="font-bold">En la descripción del depósito incluye: <code className="bg-black/50 px-2 py-1 rounded text-yellow-400">{codigoDeposito}</code></li>
                <li className="font-bold">Envía el comprobante por WhatsApp al: <a href={`https://wa.me/${whatsappPagos}`} target="_blank" rel="noopener noreferrer" className="text-green-400 underline hover:text-green-300">+{whatsappPagos}</a></li>
                <li className="font-bold">Recibirás confirmación en máximo 2 horas</li>
              </ol>

              <div className="mt-5">
                <NonstopAntiFraude />
              </div>
              
              <div className="mt-4 bg-red-500/20 border-2 border-red-400 rounded-xl p-4">
                <p className="text-red-400 font-black text-center">
                  ⏰ TU RESERVA ESTÁ ACTIVA POR 10 MINUTOS
                </p>
                <p className="text-white text-sm text-center mt-2">
                  Después de este tiempo, si no confirmamos tu pago, los asientos estarán disponibles nuevamente
                </p>
              </div>

              <button
                onClick={openHelp}
                className="mt-4 w-full flex items-center justify-center gap-2 bg-white/15 hover:bg-white/25 border border-yellow-300/60 text-yellow-200 font-black py-3 rounded-xl transition-all"
              >
                <HelpCircle size={20} />
                ¿TIENES DUDAS? VER AYUDA
              </button>
            </div>
            
            {/* Resumen de datos */}
            <div className="bg-white/10 border-2 border-white/30 rounded-2xl p-6">
              <h3 className="text-white font-black text-xl mb-4">📋 RESUMEN DE TU RESERVA</h3>
              
              {selectedSeats.map((seat, index) => (
                <div key={seat} className="bg-white/10 rounded-xl p-4 mb-4">
                  <h4 className="text-yellow-400 font-black mb-2">PASAJERO {index + 1} - {seat}</h4>
                  <div className="text-white space-y-1">
                    <p><span className="text-gray-400">Nombre:</span> {formData[seat]?.nombreCompleto}</p>
                    <p><span className="text-gray-400">CI:</span> {formData[seat]?.carnetIdentidad}</p>
                    <p><span className="text-gray-400">WhatsApp:</span> {formData[seat]?.whatsapp}</p>
                  </div>
                </div>
              ))}
              
              <div className="bg-gradient-to-r from-green-500 to-lime-500 rounded-xl p-4 mt-4">
                <p className="text-gray-900 font-black">
                  🍹 Bebida seleccionada: <span className="uppercase">{bebidaPreferida}</span>
                </p>
              </div>
              
              <div className="mt-4 pt-4 border-t-2 border-white/30">
                <div className="flex justify-between items-center">
                  <span className="text-white font-bold text-lg">TOTAL A PAGAR:</span>
                  <span className="text-yellow-400 font-black text-3xl">Bs. {totalPagar}</span>
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-col sm:flex-row gap-3 sm:justify-end">
              {!aceptado ? (
                <button
                  onClick={() => setAceptado(true)}
                  className="w-full sm:w-auto bg-gradient-to-r from-yellow-400 via-pink-500 to-cyan-400 text-slate-950 font-black px-8 py-4 rounded-xl hover:scale-[1.02] transition-all shadow-lg shadow-pink-500/30"
                >
                  ACEPTAR
                </button>
              ) : (
                <button
                  onClick={cerrarModal}
                  className="w-full sm:w-auto bg-gradient-to-r from-emerald-400 to-lime-400 text-slate-950 font-black px-8 py-4 rounded-xl hover:scale-[1.02] transition-all shadow-lg shadow-emerald-500/30"
                >
                  VOLVER A ASIENTOS
                </button>
              )}
            </div>
            
          </div>
        )}
        
      </div>
    </div>
  );
}