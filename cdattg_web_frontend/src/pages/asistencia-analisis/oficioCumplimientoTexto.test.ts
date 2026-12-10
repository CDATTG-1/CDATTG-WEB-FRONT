import { describe, expect, it } from 'vitest';
import {
  armarInformeCumplimiento,
  bandaCumplimiento,
  parrafosInforme,
  periodoOficio,
  type FichaCumplimientoOficio,
} from './oficioCumplimientoTexto';

function ficha(parcial: Partial<FichaCumplimientoOficio> & Pick<FichaCumplimientoOficio, 'pct'>): FichaCumplimientoOficio {
  return {
    fichaNumero: '1',
    programaNombre: 'Análisis y desarrollo de software',
    jornadaNombre: 'Noche',
    activa: true,
    ...parcial,
  };
}

describe('bandaCumplimiento', () => {
  it('separa los tres grupos en los cortes pedidos', () => {
    expect(bandaCumplimiento(80)).toBe('tomaron');
    expect(bandaCumplimiento(95)).toBe('tomaron');
    expect(bandaCumplimiento(79.9)).toBe('mejorar');
    expect(bandaCumplimiento(61)).toBe('mejorar');
    expect(bandaCumplimiento(60)).toBe('casi_no');
    expect(bandaCumplimiento(0)).toBe('casi_no');
  });
});

describe('armarInformeCumplimiento', () => {
  it('cuenta solo fichas activas y parte un programa en varios grupos', () => {
    const informe = armarInformeCumplimiento([
      ficha({ fichaNumero: '3173334', pct: 95 }),
      ficha({ fichaNumero: '3555837', pct: 65, jornadaNombre: 'Tarde' }),
      ficha({ fichaNumero: '3406451', pct: 40, jornadaNombre: 'Diurna' }),
      ficha({ fichaNumero: '999', pct: 100, activa: false, programaNombre: 'Cocina' }),
    ]);
    expect(informe.totalActivas).toBe(3);
    expect(informe.tomaron.map((g) => g.fichas.map((f) => f.numero))).toEqual([['3173334']]);
    expect(informe.mejorar[0]?.fichas[0]?.numero).toBe('3555837');
    expect(informe.casiNo[0]?.fichas[0]?.numero).toBe('3406451');
  });
});

describe('textos del oficio', () => {
  it('escribe el total de fichas activas y el período', () => {
    expect(parrafosInforme(59, 'del 12/09/2026 al 09/12/2026')[0]).toContain('59');
    expect(periodoOficio(false, '12/09/2026', '09/12/2026')).toBe('del 12/09/2026 al 09/12/2026');
    expect(periodoOficio(true, '12/09/2026', '09/12/2026')).toContain('inicio de cada ficha');
  });
});
