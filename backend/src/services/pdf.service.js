const PDFDocument = require('pdfkit');

const MONEDA = 'L.'; // Cambiar según el país (ej. 'Q.', '$', 'S/.')

function formatoMoneda(valor) {
  return `${MONEDA} ${Number(valor).toFixed(2)}`;
}

// Genera el PDF de reporte de ventas + estado de inventario y lo transmite
// directamente a la respuesta HTTP (streaming, sin guardar archivo en disco).
function generarReporteVentas({ res, filtros, ventas, inventario }) {
  const doc = new PDFDocument({ margin: 40, size: 'A4' });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename="reporte-ventas.pdf"');
  doc.pipe(res);

  // --- Encabezado ---
  doc.fontSize(18).text('Reporte de Ventas - Novatextil', { align: 'center' });
  doc.moveDown(0.3);
  doc.fontSize(10).fillColor('#555')
    .text(`Generado: ${new Date().toLocaleString()}`, { align: 'center' });

  if (filtros.desde || filtros.hasta) {
    doc.text(
      `Rango: ${filtros.desde || 'inicio'} a ${filtros.hasta || 'hoy'}`,
      { align: 'center' }
    );
  }
  doc.fillColor('#000').moveDown(1);

  // --- Resumen ---
  const totalVentas = ventas.reduce((acc, v) => acc + Number(v.total), 0);
  doc.fontSize(12).text('Resumen', { underline: true });
  doc.fontSize(10)
    .text(`Número de ventas: ${ventas.length}`)
    .text(`Total ingresado: ${formatoMoneda(totalVentas)}`);
  doc.moveDown(1);

  // --- Tabla de ventas ---
  doc.fontSize(12).text('Detalle de Ventas', { underline: true });
  doc.moveDown(0.5);

  const colX = { fecha: 40, tela: 150, yardas: 330, precio: 400, total: 470 };
  const drawRow = (y, fecha, tela, yardas, precio, total, bold = false) => {
    doc.font(bold ? 'Helvetica-Bold' : 'Helvetica').fontSize(9);
    doc.text(fecha, colX.fecha, y, { width: 105 });
    doc.text(tela, colX.tela, y, { width: 175 });
    doc.text(String(yardas), colX.yardas, y, { width: 65, align: 'right' });
    doc.text(precio, colX.precio, y, { width: 65, align: 'right' });
    doc.text(total, colX.total, y, { width: 85, align: 'right' });
  };

  let y = doc.y;
  drawRow(y, 'Fecha', 'Tela', 'Yardas', 'Precio/yd', 'Subtotal', true);
  y += 16;
  doc.moveTo(40, y - 4).lineTo(555, y - 4).strokeColor('#ccc').stroke();

  for (const venta of ventas) {
    for (const linea of venta.detalle) {
      if (y > 760) {
        doc.addPage();
        y = 40;
      }
      drawRow(
        y,
        new Date(venta.fecha_venta).toLocaleDateString(),
        linea.producto_nombre,
        Number(linea.cantidad_yardas).toFixed(2),
        formatoMoneda(linea.precio_unitario),
        formatoMoneda(linea.subtotal)
      );
      y += 16;
    }
  }

  // --- Estado del inventario ---
  doc.addPage();
  doc.fontSize(12).text('Estado Actual del Inventario', { underline: true });
  doc.moveDown(0.5);

  y = doc.y;
  const invCol = { codigo: 40, nombre: 130, stock: 320, costo: 400, precio: 480 };
  const drawInvRow = (yy, codigo, nombre, stock, costo, precio, bold = false) => {
    doc.font(bold ? 'Helvetica-Bold' : 'Helvetica').fontSize(9);
    doc.text(codigo, invCol.codigo, yy, { width: 85 });
    doc.text(nombre, invCol.nombre, yy, { width: 185 });
    doc.text(String(stock), invCol.stock, yy, { width: 75, align: 'right' });
    doc.text(costo, invCol.costo, yy, { width: 75, align: 'right' });
    doc.text(precio, invCol.precio, yy, { width: 75, align: 'right' });
  };

  drawInvRow(y, 'Código', 'Tela', 'Stock (yd)', 'Costo/yd', 'Precio/yd', true);
  y += 16;
  doc.moveTo(40, y - 4).lineTo(555, y - 4).strokeColor('#ccc').stroke();

  for (const item of inventario) {
    if (y > 760) {
      doc.addPage();
      y = 40;
    }
    drawInvRow(
      y,
      item.codigo,
      item.nombre,
      Number(item.stock_actual).toFixed(2),
      formatoMoneda(item.costo_yarda),
      formatoMoneda(item.precio_venta_yarda)
    );
    y += 16;
  }

  doc.end();
}

module.exports = { generarReporteVentas };
