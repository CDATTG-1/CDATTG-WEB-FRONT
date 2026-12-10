import { describe, expect, it } from 'vitest';
import type { LmsActividadItem } from '../../types/lms';
import { actividadesEntregadas, actividadesPendientes, actividadesVencidas } from './lmsActividadFiltro';

const now = new Date('2026-04-12T10:00:00.000Z');
const actividad = (id: number, plazo: string | null, entregada: boolean, cantidad_entregas = 0): LmsActividadItem => ({
  id,
  tipo: 'TRABAJO',
  titulo: `Actividad ${id}`,
  cuerpo: '',
  habilita_carga: true,
  calificacion_max: 100,
  plazo_entrega: plazo,
  creado_en: '2026-04-01T00:00:00.000Z',
  archivos: [],
  entregada,
  cantidad_entregas,
});

const actividades = [
  actividad(1, '2026-04-13T10:00:00.000Z', false, 0),
  actividad(2, '2026-04-11T10:00:00.000Z', false, 0),
  actividad(3, '2026-04-13T10:00:00.000Z', true, 2),
];

describe('filtros de actividades LMS', () => {
  it('muestra al aprendiz las pendientes no vencidas', () => {
    expect(actividadesPendientes(actividades, false, now).map(({ id }) => id)).toEqual([1]);
  });

  it('incluye en pendientes del instructor las no vencidas aunque ya tengan entrega', () => {
    expect(actividadesPendientes(actividades, true, now).map(({ id }) => id)).toEqual([1, 3]);
  });

  it('distingue las entregadas de aprendices e instructores', () => {
    expect(actividadesEntregadas(actividades, false).map(({ id }) => id)).toEqual([3]);
    expect(actividadesEntregadas(actividades, true).map(({ id }) => id)).toEqual([3]);
  });

  it('muestra vencidas no entregadas al aprendiz y todas las vencidas al instructor', () => {
    expect(actividadesVencidas(actividades, false, now).map(({ id }) => id)).toEqual([2]);
    expect(actividadesVencidas(actividades, true, now).map(({ id }) => id)).toEqual([2]);
  });
});
