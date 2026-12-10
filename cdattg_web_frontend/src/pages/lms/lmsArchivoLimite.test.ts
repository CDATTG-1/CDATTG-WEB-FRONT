import { describe, expect, it } from 'vitest';
import { LMS_MAX_BYTES_ARCHIVO, mensajeArchivosFueraDeLimite } from './lmsArchivoLimite';

describe('límite de adjuntos LMS', () => {
  it('acepta archivos de hasta 10 MB inclusive', () => {
    expect(mensajeArchivosFueraDeLimite([{ name: 'guia.pdf', size: LMS_MAX_BYTES_ARCHIVO }])).toBeNull();
  });

  it('muestra el nombre del primer archivo que excede 10 MB', () => {
    expect(mensajeArchivosFueraDeLimite([
      { name: 'guia.pdf', size: LMS_MAX_BYTES_ARCHIVO },
      { name: 'evidencia.pdf', size: LMS_MAX_BYTES_ARCHIVO + 1 },
    ])).toBe('El archivo evidencia.pdf supera 10 MB');
  });

  it('acepta una lista vacía', () => {
    expect(mensajeArchivosFueraDeLimite([])).toBeNull();
  });
});
