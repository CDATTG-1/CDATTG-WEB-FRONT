import { describe, expect, it } from 'vitest';
import { esPdfNombre, mensajeArchivosNoPdf } from './lmsArchivoPdf';

describe('validación PDF LMS', () => {
  it('reconoce la extensión PDF sin distinguir mayúsculas', () => {
    expect(esPdfNombre('evidencia.PDF')).toBe(true);
  });

  it('rechaza extensiones distintas o un nombre sin extensión', () => {
    expect(esPdfNombre('evidencia.docx')).toBe(false);
    expect(esPdfNombre('evidencia')).toBe(false);
  });

  it('informa el primer archivo que no es PDF', () => {
    expect(mensajeArchivosNoPdf([{ name: 'guia.pdf' }, { name: 'evidencia.zip' }]))
      .toBe('Solo se admite PDF: evidencia.zip');
  });

  it('permite la lista sin archivos', () => {
    expect(mensajeArchivosNoPdf([])).toBeNull();
  });
});
