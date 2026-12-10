import { jsPDF } from 'jspdf';
import logoSenaSvg from '../../../logo-sena-verde-complementario-svg-2022.svg';
import logoColombiaUrl from '../../assets/oficio-sena/logo-colombia.png';
import pieSenaUrl from '../../assets/oficio-sena/pie-sena-comunica.png';
import {
  CENTRO_NOMBRE,
  CODIGO_FORMATO,
  PIE_DIRECCION,
  encabezadoCiudadFecha,
} from '../bienestar/alertas-consecutivas/oficioSenaAlertasTexto';
import {
  nombreArchivoInforme,
  parrafosInforme,
  type GrupoPrograma,
  type InformeCumplimiento,
} from './oficioCumplimientoTexto';

const VERDE_SENA: [number, number, number] = [57, 169, 0];
const GRIS_TEXTO: [number, number, number] = [40, 40, 40];
const PAGE: [number, number] = [215.9, 330.2];
const MARGEN = 30;
const PIE_RESERVA = 42;

export type DatosOficioCumplimiento = Readonly<{
  informe: InformeCumplimiento;
  periodo: string;
  generadorNombre: string;
  generadorCargo: string;
  fechaOficioIso: string;
}>;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('No se pudo cargar el membrete institucional.'));
    img.src = src;
  });
}

function imageToPngDataUrl(img: HTMLImageElement, longEdgePx: number): string {
  const ratio = img.naturalWidth / Math.max(1, img.naturalHeight);
  const width = ratio >= 1 ? longEdgePx : Math.max(1, Math.round(longEdgePx * ratio));
  const height = ratio >= 1 ? Math.max(1, Math.round(longEdgePx / ratio)) : longEdgePx;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('No se pudo rasterizar el logo institucional.');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, width, height);
  return canvas.toDataURL('image/png');
}

function fitLogo(img: HTMLImageElement, maxW: number, maxH: number): { w: number; h: number } {
  const ratio = img.naturalWidth / Math.max(1, img.naturalHeight);
  let w = maxW;
  let h = w / ratio;
  if (h > maxH) {
    h = maxH;
    w = h * ratio;
  }
  return { w, h };
}

function addLogo(doc: jsPDF, img: HTMLImageElement, x: number, y: number, maxW: number, maxH: number): { w: number; h: number } {
  const size = fitLogo(img, maxW, maxH);
  const px = Math.round(Math.max(size.w, size.h) * 12);
  doc.addImage(imageToPngDataUrl(img, px), 'PNG', x, y, size.w, size.h, undefined, 'NONE');
  return size;
}

function dibujarMembrete(
  doc: jsPDF,
  logoColombia: HTMLImageElement,
  logoSena: HTMLImageElement,
): number {
  const pageW = doc.internal.pageSize.getWidth();
  const headerTop = 8;
  const colombia = addLogo(doc, logoColombia, MARGEN, headerTop + 4, 52, 16);
  const sena = fitLogo(logoSena, 26, 26);
  addLogo(doc, logoSena, pageW - MARGEN - sena.w, headerTop, 26, 26);
  const headerBottom = Math.max(headerTop + 4 + colombia.h, headerTop + sena.h) + 4;
  doc.setDrawColor(...VERDE_SENA);
  doc.setLineWidth(0.45);
  doc.line(MARGEN, headerBottom, pageW - MARGEN, headerBottom);
  return headerBottom + 10;
}

function dibujarPie(doc: jsPDF, pieSena: HTMLImageElement): void {
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const lineaPieY = pageH - 36;
  doc.setDrawColor(...VERDE_SENA);
  doc.setLineWidth(0.35);
  doc.line(MARGEN, lineaPieY, pageW - MARGEN, lineaPieY);
  addLogo(doc, pieSena, (pageW - 42) / 2, lineaPieY + 2, 42, 11);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(...VERDE_SENA);
  doc.text(CENTRO_NOMBRE, pageW / 2, pageH - 10, { align: 'center' });
  doc.text(PIE_DIRECCION, pageW / 2, pageH - 5.5, { align: 'center' });
  doc.setFontSize(7);
  doc.text(CODIGO_FORMATO, pageW - 8, pageH / 2, { align: 'center', angle: 90 });
}

function escribirJustificado(doc: jsPDF, text: string, x: number, y: number, maxWidth: number, lineHeight: number): number {
  const lines = doc.splitTextToSize(text, maxWidth) as string[];
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (i === lines.length - 1 || !line.includes(' ')) {
      doc.text(line, x, y);
    } else {
      doc.text(line, x, y, { align: 'justify', maxWidth });
    }
    y += lineHeight;
  }
  return y;
}

function tituloGrupo(banda: 'tomaron' | 'mejorar' | 'casi_no', grupos: GrupoPrograma[]): string {
  const fichas = grupos.reduce((suma, grupo) => suma + grupo.fichas.length, 0);
  if (banda === 'tomaron') return `Programas que tomaron asistencia (80% o más) — ${fichas} fichas`;
  if (banda === 'mejorar') return `Programas a los que les falta mejorar (61% a 79%) — ${fichas} fichas`;
  return `Programas que casi no toman asistencia (0% a 60%) — ${fichas} fichas`;
}

export async function generarOficioCumplimientoPdf(datos: DatosOficioCumplimiento): Promise<void> {
  const [logoColombia, logoSena, pieSena] = await Promise.all([
    loadImage(logoColombiaUrl),
    loadImage(logoSenaSvg),
    loadImage(pieSenaUrl),
  ]);
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: PAGE });
  const pageW = doc.internal.pageSize.getWidth();
  const ancho = pageW - MARGEN * 2;
  const limite = () => doc.internal.pageSize.getHeight() - PIE_RESERVA;

  const nuevaPagina = () => {
    doc.addPage();
    return dibujarMembrete(doc, logoColombia, logoSena);
  };
  const asegurar = (y: number, alto: number) => (y + alto > limite() ? nuevaPagina() : y);

  let y = dibujarMembrete(doc, logoColombia, logoSena);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(...GRIS_TEXTO);
  doc.text(encabezadoCiudadFecha(datos.fechaOficioIso), pageW - MARGEN, y, { align: 'right' });
  y += 12;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('Para:', MARGEN, y);
  doc.setFontSize(11);
  doc.text('COORDINACIÓN ACADÉMICA', MARGEN + 16, y);
  y += 5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(CENTRO_NOMBRE, MARGEN + 16, y);
  y += 8;

  doc.setFont('helvetica', 'bold');
  const asunto = 'Asunto: Informe de cumplimiento de la toma de asistencia por programa.';
  const asuntoLines = doc.splitTextToSize(asunto, ancho) as string[];
  doc.text(asuntoLines, MARGEN, y);
  y += asuntoLines.length * 5 + 6;

  doc.setFont('helvetica', 'normal');
  doc.text('Cordial saludo.', MARGEN, y);
  y += 8;

  for (const parrafo of parrafosInforme(datos.informe.totalActivas, datos.periodo)) {
    const alto = (doc.splitTextToSize(parrafo, ancho) as string[]).length * 5.2 + 4;
    y = asegurar(y, alto);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    doc.setTextColor(...GRIS_TEXTO);
    y = escribirJustificado(doc, parrafo, MARGEN, y, ancho, 5.2);
    y += 4;
  }

  const secciones: Array<['tomaron' | 'mejorar' | 'casi_no', GrupoPrograma[]]> = [
    ['tomaron', datos.informe.tomaron],
    ['mejorar', datos.informe.mejorar],
    ['casi_no', datos.informe.casiNo],
  ];
  for (const [banda, grupos] of secciones) {
    y = asegurar(y, 12);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(...GRIS_TEXTO);
    const titulo = doc.splitTextToSize(tituloGrupo(banda, grupos), ancho) as string[];
    doc.text(titulo, MARGEN, y);
    y += titulo.length * 5 + 3;
    if (grupos.length === 0) {
      y = asegurar(y, 8);
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(10);
      doc.text('Ningún programa en este grupo.', MARGEN, y);
      y += 8;
      continue;
    }
    for (const grupo of grupos) {
      y = asegurar(y, 8);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      const encabezado = `${grupo.programa} — ${grupo.fichas.length} ${grupo.fichas.length === 1 ? 'ficha' : 'fichas'}`;
      const lineasPrograma = doc.splitTextToSize(encabezado, ancho) as string[];
      doc.text(lineasPrograma, MARGEN, y);
      y += lineasPrograma.length * 4.6 + 1;
      doc.setFont('helvetica', 'normal');
      for (const ficha of grupo.fichas) {
        y = asegurar(y, 5);
        const detalle = `Ficha ${ficha.numero} · ${ficha.jornada} · ${ficha.pct}%`;
        doc.text(detalle, MARGEN + 4, y);
        y += 4.6;
      }
      y += 2;
    }
    y += 2;
  }

  y = asegurar(y, 52);
  y += 4;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(...GRIS_TEXTO);
  doc.text('Atentamente,', MARGEN, y);
  y += 18;
  doc.setDrawColor(80, 80, 80);
  doc.setLineWidth(0.2);
  doc.line(MARGEN, y, MARGEN + Math.min(80, ancho), y);
  y += 6;
  doc.setFont('helvetica', 'bold');
  const nombreLines = doc.splitTextToSize(datos.generadorNombre, ancho) as string[];
  doc.text(nombreLines, MARGEN, y);
  y += nombreLines.length * 5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(datos.generadorCargo, MARGEN, y);

  const paginas = doc.getNumberOfPages();
  for (let i = 1; i <= paginas; i += 1) {
    doc.setPage(i);
    dibujarPie(doc, pieSena);
  }
  doc.save(nombreArchivoInforme(datos.fechaOficioIso));
}
