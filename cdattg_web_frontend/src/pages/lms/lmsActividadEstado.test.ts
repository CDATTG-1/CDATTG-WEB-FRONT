import { describe, expect, it } from 'vitest';
import { estadoPlazo, etiquetaEntregaAlumno } from './lmsActividadEstado';

describe('estado de plazo LMS', () => {
  const now = new Date('2026-04-12T10:00:00.000Z');

  it('clasifica actividades sin fecha o con fecha inválida como sin plazo', () => {
    expect(estadoPlazo(null, now)).toBe('sin_plazo');
    expect(estadoPlazo('no-es-fecha', now)).toBe('sin_plazo');
  });

  it('considera vencido un plazo anterior al reloj actual', () => {
    expect(estadoPlazo('2026-04-12T09:59:59.999Z', now)).toBe('vencida');
    expect(etiquetaEntregaAlumno('2026-04-12T09:59:59.999Z', now)).toBe('Entregar con retraso');
  });

  it('incluye la hora actual y las siguientes 72 horas en por vencer', () => {
    expect(estadoPlazo(now.toISOString(), now)).toBe('por_vencer');
    expect(estadoPlazo('2026-04-15T10:00:00.000Z', now)).toBe('por_vencer');
  });

  it('marca en plazo lo que vence después de 72 horas', () => {
    expect(estadoPlazo('2026-04-15T10:00:00.001Z', now)).toBe('en_plazo');
  });
});
