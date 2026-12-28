// ============================================
// GENERACIÓN DE PDF - LISTA DE PASAJEROS PAGADOS
// ============================================

import { PRECIO_ASIENTO } from './database-nonstop';

const formatoFecha = (fecha) => {
  if (!fecha) return '—';
  return new Date(fecha).toLocaleString('es-BO', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

/**
 * Descarga un PDF con todos los pasajeros de las reservas con estado 'pagado'.
 * @param {Array} reservas - Reservas devueltas por obtenerReservasAdmin()
 * @returns {Promise<number>} Cantidad de pasajeros incluidos en el PDF
 */
export async function descargarPDFPasajerosPagados(reservas = []) {
  const pagadas = reservas.filter(r => r.estado === 'pagado');

  const filas = [];
  for (const reserva of pagadas) {
    const pasajeros = reserva.pasajeros || [];
    const datos = pasajeros.length > 0
      ? pasajeros
      : (reserva.asientos || []).map(asiento => ({ asiento, nombre_completo: '—', carnet_identidad: '—', whatsapp: '—' }));

    for (const p of datos) {
      filas.push({
        bus: reserva.bus_codigo || 'bus-001',
        asiento: p.asiento || '—',
        nombre: p.nombre_completo || '—',
        ci: p.carnet_identidad || '—',
        whatsapp: p.whatsapp || '—',
        bebida: reserva.bebida_preferida || '—',
        codigo: reserva.codigo_deposito || '—',
        confirmado: formatoFecha(reserva.confirmado_en || reserva.timestamp),
      });
    }
  }

  filas.sort((a, b) =>
    a.bus.localeCompare(b.bus) || a.asiento.localeCompare(b.asiento, undefined, { numeric: true })
  );

  if (filas.length === 0) {
    throw new Error('No hay pasajeros con pago confirmado para descargar');
  }

  const [{ jsPDF }, { autoTable }] = await Promise.all([
    import('jspdf'),
    import('jspdf-autotable'),
  ]);

  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const ancho = doc.internal.pageSize.getWidth();
  const hoy = formatoFecha(new Date());
  const totalRecaudado = pagadas.reduce((sum, r) => sum + parseFloat(r.total_pagar || 0), 0);

  // Encabezado
  doc.setFillColor(46, 16, 74);
  doc.rect(0, 0, ancho, 30, 'F');
  doc.setTextColor(255, 224, 71);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('NON STOP MADNESS - LISTA DE PASAJEROS PAGADOS', 14, 13);
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(
    'Viaje SOLO DE IDA (sin regreso) | La Paz -> Cochabamba | Salida 23:00 - 5 FEB 2027 | Bus Fiesta 3 filas | WiFi gratis real',
    14, 22
  );

  // Resumen
  doc.setTextColor(30, 30, 30);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(`Pasajeros pagados: ${filas.length}`, 14, 37);
  doc.text(`Reservas pagadas: ${pagadas.length}`, 70, 37);
  doc.text(`Precio por asiento: Bs. ${PRECIO_ASIENTO}`, 125, 37);
  doc.text(`Total recaudado: Bs. ${totalRecaudado.toFixed(2)}`, 175, 37);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(100, 100, 100);
  doc.text(`Generado: ${hoy}`, 14, 43);

  autoTable(doc, {
    startY: 47,
    head: [[
      'N°', 'BUS', 'ASIENTO', 'NOMBRE COMPLETO', 'CI', 'WHATSAPP',
      'BEBIDA', 'CODIGO DEPOSITO', 'CONFIRMADO',
    ]],
    body: filas.map((f, idx) => [
      String(idx + 1),
      f.bus,
      f.asiento,
      f.nombre,
      f.ci,
      f.whatsapp,
      f.bebida.toUpperCase(),
      f.codigo,
      f.confirmado,
    ]),
    theme: 'grid',
    styles: { font: 'helvetica', fontSize: 8, cellPadding: 2.2, lineColor: [215, 205, 225], lineWidth: 0.1 },
    headStyles: { fillColor: [88, 28, 135], textColor: 255, fontStyle: 'bold', fontSize: 8 },
    alternateRowStyles: { fillColor: [248, 245, 252] },
    columnStyles: {
      0: { cellWidth: 9, halign: 'center' },
      1: { cellWidth: 18 },
      2: { cellWidth: 16, halign: 'center', fontStyle: 'bold' },
      3: { cellWidth: 55 },
      4: { cellWidth: 22 },
      5: { cellWidth: 25 },
      6: { cellWidth: 20 },
      7: { cellWidth: 58 },
      8: { cellWidth: 32 },
    },
    didDrawPage: () => {
      const pagina = doc.internal.getCurrentPageInfo().pageNumber;
      const total = doc.getNumberOfPages();
      doc.setFontSize(8);
      doc.setTextColor(110, 110, 110);
      doc.text(`Pagina ${pagina} de ${total}`, ancho - 14, doc.internal.pageSize.getHeight() - 8, { align: 'right' });
    },
  });

  const fechaArchivo = new Date().toISOString().slice(0, 10);
  doc.save(`pasajeros-pagados-nonstop-madness-${fechaArchivo}.pdf`);

  return filas.length;
}
