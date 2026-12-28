// ============================================
// FUNCIONES DE BASE DE DATOS - NON STOP MADNESS
// ============================================

import { supabase } from './supabase';

// Tiempo que el asiento se mantiene reservado antes de liberarse (minutos)
const TIEMPO_RESERVA_MINUTOS = 10;

// Precio único por asiento (Bs.) y bus inicial del sistema
export const PRECIO_ASIENTO = 250;
export const BUS_POR_DEFECTO = 'bus-001';

// ============================================
// 1. OBTENER CONFIGURACIÓN
// ============================================
export async function obtenerConfiguracion() {
  const { data, error } = await supabase
    .from('configuracion')
    .select('*');
  
  if (error) {
    console.error('Error obteniendo configuración:', error);
    return null;
  }
  
  // Convertir array a objeto clave-valor
  const config = {};
  data.forEach(item => {
    config[item.clave] = item.valor;
  });
  
  return config;
}

// ============================================
// 2. OBTENER ASIENTOS DEL BUS
// ============================================
export async function obtenerBuses() {
  const { data, error } = await supabase
    .from('buses')
    .select('id, codigo, nombre, activo')
    .eq('activo', true)
    .order('codigo', { ascending: true });

  if (error) {
    console.error('Error obteniendo buses:', error);
    return [];
  }

  return data || [];
}

export async function obtenerAsientosBus(busId = BUS_POR_DEFECTO) {
  // Primero obtenemos el ID del bus por su código
  const { data: bus, error: busError } = await supabase
    .from('buses')
    .select('id')
    .eq('codigo', busId)
    .single();
  
  if (busError) {
    console.error('Error obteniendo bus:', busError);
    return null;
  }
  
  // Luego obtenemos todos los asientos
  const { data: asientos, error } = await supabase
    .from('asientos')
    .select('*')
    .eq('bus_id', bus.id)
    .order('piso', { ascending: false }) // Piso alto primero
    .order('fila', { ascending: true })
    .order('letra', { ascending: true });
  
  if (error) {
    console.error('Error obteniendo asientos:', error);
    return null;
  }
  
  return asientos;
}

// ============================================
// 3. OBTENER ASIENTOS OCUPADOS/RESERVADOS
// ============================================
export async function obtenerAsientosNoDisponibles(busId = BUS_POR_DEFECTO) {
  const { data: bus, error: busError } = await supabase
    .from('buses')
    .select('id')
    .eq('codigo', busId)
    .single();
  
  if (busError) return [];
  
  const { data: asientos, error } = await supabase
    .from('asientos')
    .select('codigo')
    .eq('bus_id', bus.id)
    .in('estado', ['reservado', 'ocupado']);
  
  if (error) {
    console.error('Error obteniendo asientos no disponibles:', error);
    return [];
  }
  
  return asientos.map(a => a.codigo);
}

// ============================================
// 4. CREAR RESERVA
// ============================================
export async function crearReserva({
  busId = BUS_POR_DEFECTO,
  asientos, // Array de códigos: ['PB-1A', 'PA-3C']
  codigoDeposito,
  bebidaPreferida,
  pasajeros, // Array de objetos con datos de cada pasajero
  totalPagar
}) {
  try {
    // 0) Liberar primero las reservas que superaron los 10 minutos
    await expirarReservasVencidas();

    // 1. Obtener ID del bus
    const { data: bus, error: busError } = await supabase
      .from('buses')
      .select('id')
      .eq('codigo', busId)
      .single();
    
    if (busError) throw busError;
    
    // 2. Verificar que los asientos estén disponibles
    const { data: asientosActuales, error: asientosError } = await supabase
      .from('asientos')
      .select('codigo, estado')
      .eq('bus_id', bus.id)
      .in('codigo', asientos);
    
    if (asientosError) throw asientosError;

    if (!asientosActuales || asientosActuales.length !== asientos.length) {
      throw new Error('Algunos asientos no pertenecen a este bus');
    }

    const noDisponibles = asientosActuales.filter(a => a.estado !== 'disponible');
    if (noDisponibles.length > 0) {
      throw new Error(`Asientos ya no disponibles: ${noDisponibles.map(a => a.codigo).join(', ')}`);
    }
    
    // 3. Tiempo de expiración: 10 minutos (el valor guardado en DB podria ser otro)
    const tiempoMinutos = TIEMPO_RESERVA_MINUTOS;
    
    // 4. Calcular tiempo de expiración
    const ahora = new Date();
    const expira = new Date(ahora.getTime() + tiempoMinutos * 60 * 1000);
    
    // 5. Crear la reserva
    const { data: reserva, error: reservaError } = await supabase
      .from('reservas')
      .insert({
        bus_id: bus.id,
        codigo_deposito: codigoDeposito,
        asientos,
        bebida_preferida: bebidaPreferida,
        estado: 'reservado',
        total_pagar: totalPagar,
        expira: expira.toISOString()
      })
      .select()
      .single();
    
    if (reservaError) throw reservaError;
    
    // 5. Insertar datos de cada pasajero
    const pasajerosData = pasajeros.map(p => ({
      reserva_id: reserva.id,
      asiento: p.asiento,
      nombre_completo: p.nombreCompleto,
      carnet_identidad: p.carnetIdentidad,
      whatsapp: p.whatsapp
    }));
    
    const { error: pasajerosError } = await supabase
      .from('pasajeros')
      .insert(pasajerosData);
    
    if (pasajerosError) throw pasajerosError;
    
    // 6. Actualizar estado de asientos a 'reservado'
    const { error: updateError } = await supabase
      .from('asientos')
      .update({ 
        estado: 'reservado',
        reserva_id: reserva.id
      })
      .eq('bus_id', bus.id)
      .in('codigo', asientos);
    
    if (updateError) throw updateError;
    
    return { success: true, reserva };
    
  } catch (error) {
    console.error('Error creando reserva:', error);
    return { success: false, error: error.message };
  }
}

// ============================================
// 5. CONFIRMAR PAGO (ADMIN)
// ============================================
export async function confirmarPago(codigoDeposito, confirmedBy = 'admin') {
  try {
    // 1. Actualizar estado de la reserva
    const { data: reserva, error: reservaError } = await supabase
      .from('reservas')
      .update({
        estado: 'pagado',
        confirmado_en: new Date().toISOString(),
        confirmado_por: confirmedBy
      })
      .eq('codigo_deposito', codigoDeposito)
      .eq('estado', 'reservado')
      .select()
      .single();
    
    if (reservaError) throw reservaError;
    
    // 2. Actualizar asientos a 'ocupado'
    const { error: asientosError } = await supabase
      .from('asientos')
      .update({ estado: 'ocupado' })
      .eq('reserva_id', reserva.id);
    
    if (asientosError) throw asientosError;
    
    return { success: true };
    
  } catch (error) {
    console.error('Error confirmando pago:', error);
    return { success: false, error: error.message };
  }
}

// ============================================
// 6. CANCELAR RESERVA
// ============================================
export async function cancelarReserva(codigoDeposito) {
  try {
    // 1. Obtener la reserva
    const { data: reserva, error: reservaError } = await supabase
      .from('reservas')
      .select('id, bus_id, asientos')
      .eq('codigo_deposito', codigoDeposito)
      .single();
    
    if (reservaError) throw reservaError;
    
    // 2. Actualizar estado de la reserva
    await supabase
      .from('reservas')
      .update({ estado: 'cancelado' })
      .eq('codigo_deposito', codigoDeposito);
    
    // 3. Liberar asientos
    const { error: asientosError } = await supabase
      .from('asientos')
      .update({ 
        estado: 'disponible',
        reserva_id: null
      })
      .eq('bus_id', reserva.bus_id)
      .in('codigo', reserva.asientos);
    
    if (asientosError) throw asientosError;
    
    return { success: true };
    
  } catch (error) {
    console.error('Error cancelando reserva:', error);
    return { success: false, error: error.message };
  }
}

// ============================================
// 7. EXPIRAR RESERVAS VENCIDAS
// ============================================
export async function expirarReservasVencidas() {
  try {
    // 1) Expiración en base de datos (función RPC)
    const { error } = await supabase.rpc('expirar_reservas');


    if (error) throw error;

    // 2) Respaldo: expirar por la columna 'expira' aunque el RPC use otro tiempo
    const ahoraISO = new Date().toISOString();
    const { data: vencidas, error: vencidasError } = await supabase
      .from('reservas')
      .select('id, bus_id, asientos')
      .eq('estado', 'reservado')
      .lte('expira', ahoraISO);

    if (vencidasError) {
      console.error('Error revisando reservas vencidas:', vencidasError);
      return { success: true };
    }

    for (const reserva of vencidas || []) {
      const { error: reservaError } = await supabase
        .from('reservas')
        .update({ estado: 'cancelado' })
        .eq('id', reserva.id)
        .eq('estado', 'reservado');

      if (reservaError) {
        console.error('Error expirando reserva:', reservaError);
        continue;
      }

      const { error: asientosError } = await supabase
        .from('asientos')
        .update({ estado: 'disponible', reserva_id: null })
        .eq('bus_id', reserva.bus_id)
        .in('codigo', reserva.asientos)
        .eq('reserva_id', reserva.id);

      if (asientosError) {
        console.error('Error liberando asientos:', asientosError);
      }
    }

    return { success: true };

  } catch (error) {
    console.error('Error expirando reservas:', error);
    return { success: false, error: error.message };
  }
}

// ============================================
// 8. OBTENER RESERVAS ACTIVAS
// ============================================
export async function obtenerReservasActivas() {
  const { data, error } = await supabase
    .from('vista_reservas_activas')
    .select('*')
    .order('minutos_restantes', { ascending: true });
  
  if (error) {
    console.error('Error obteniendo reservas activas:', error);
    return [];
  }
  
  return data;
}

// ============================================
// 9. OBTENER URL DEL QR DE PAGO
// ============================================
export async function obtenerQRPago() {
  const { data, error } = await supabase
    .from('configuracion')
    .select('valor')
    .eq('clave', 'qr_pago_url')
    .single();
  
  if (error) {
    console.error('Error obteniendo QR:', error);
    return null;
  }
  
  return data.valor;
}

// ============================================
// 10. SUBIR IMAGEN QR AL STORAGE
// ============================================
export async function subirQRPago(file) {
  const fileName = `qr-pago-${Date.now()}.png`;
  
  const { data, error } = await supabase.storage
    .from('imagenes')
    .upload(`qr-pagos/${fileName}`, file);
  
  if (error) {
    console.error('Error subiendo QR:', error);
    return { success: false, error: error.message };
  }
  
  // Obtener URL pública
  const { data: urlData } = supabase.storage
    .from('imagenes')
    .getPublicUrl(`qr-pagos/${fileName}`);
  
  // Actualizar configuración con la nueva URL
  await supabase
    .from('configuracion')
    .update({ valor: urlData.publicUrl })
    .eq('clave', 'qr_pago_url');
  
  return { success: true, url: urlData.publicUrl };
}

// ============================================
// 11. OBTENER ESTADÍSTICAS DEL BUS
// ============================================
export async function obtenerEstadisticas(busId = BUS_POR_DEFECTO) {
  const { data, error } = await supabase
    .from('vista_ocupacion_buses')
    .select('*')
    .eq('bus_codigo', busId)
    .single();
  
  if (error) {
    console.error('Error obteniendo estadísticas:', error);
    return null;
  }
  
  return data;
}

// ============================================
// 12. OBTENER TODAS LAS RESERVAS (ADMIN)
// ============================================
export async function obtenerReservasAdmin(busId = BUS_POR_DEFECTO) {
  try {
    let busIds = null;
    let busMap = {};

    if (busId && busId !== 'todos') {
      // 1. Obtener ID del bus específico
      const { data: bus, error: busError } = await supabase
        .from('buses')
        .select('id, codigo, nombre')
        .eq('codigo', busId)
        .single();

      if (busError) {
        console.error('Error obteniendo bus:', busError);
        return [];
      }

      busIds = [bus.id];
      busMap[bus.id] = bus;
    } else {
      const { data: buses, error: busesError } = await supabase
        .from('buses')
        .select('id, codigo, nombre')
        .order('codigo', { ascending: true });

      if (busesError) {
        console.error('Error obteniendo buses:', busesError);
      } else {
        busMap = Object.fromEntries((buses || []).map(b => [b.id, b]));
        busIds = (buses || []).map(b => b.id);
      }
    }

    // 2. Obtener todas las reservas
    let reservasQuery = supabase
      .from('reservas')
      .select('*')
      .order('timestamp', { ascending: false });

    if (busIds && busIds.length > 0) {
      reservasQuery = reservasQuery.in('bus_id', busIds);
    }

    const { data: reservas, error: reservasError } = await reservasQuery;
    
    if (reservasError) {
      console.error('Error obteniendo reservas:', reservasError);
      return [];
    }
    
    // 3. Obtener los pasajeros de todas las reservas en una sola consulta
    const reservaIds = reservas.map(r => r.id);
    const pasajerosPorReserva = {};
    let errorPasajeros = null;

    if (reservaIds.length > 0) {
      const { data: pasajeros, error: pasajerosError } = await supabase
        .from('pasajeros')
        .select('reserva_id, asiento, nombre_completo, carnet_identidad, whatsapp')
        .in('reserva_id', reservaIds);

      if (pasajerosError) {
        errorPasajeros = pasajerosError.message;
        console.error('Error obteniendo pasajeros:', pasajerosError);
      } else {
        for (const pasajero of pasajeros || []) {
          if (!pasajerosPorReserva[pasajero.reserva_id]) {
            pasajerosPorReserva[pasajero.reserva_id] = [];
          }
          pasajerosPorReserva[pasajero.reserva_id].push(pasajero);
        }
      }
    }

    return reservas.map(reserva => {
      const pasajeros = pasajerosPorReserva[reserva.id] || [];
      const bus = busMap[reserva.bus_id];
      return {
        ...reserva,
        bus_codigo: bus?.codigo || BUS_POR_DEFECTO,
        bus_nombre: bus?.nombre || '',
        pasajeros,
        total_pasajeros: pasajeros.length || reserva.asientos?.length || 0,
        ...(errorPasajeros ? { error_pasajeros: errorPasajeros } : {})
      };
    });
    
  } catch (error) {
    console.error('Error obteniendo reservas admin:', error);
    return [];
  }
}