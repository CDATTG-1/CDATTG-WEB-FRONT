export type BandaCumplimiento = 'tomaron' | 'mejorar' | 'casi_no';

export type FichaCumplimientoOficio = Readonly<{
  fichaNumero: string;
  programaNombre: string;
  jornadaNombre: string;
  pct: number;
  activa: boolean;
}>;

export type FichaEnPrograma = Readonly<{
  numero: string;
  jornada: string;
  pct: number;
}>;

export type GrupoPrograma = Readonly<{
  programa: string;
  fichas: FichaEnPrograma[];
}>;

export type InformeCumplimiento = Readonly<{
  totalActivas: number;
  tomaron: GrupoPrograma[];
  mejorar: GrupoPrograma[];
  casiNo: GrupoPrograma[];
}>;

const SIN_PROGRAMA = 'Programa sin nombre';

/** 80% o más tomó asistencia. De 61% a 79% le falta mejorar. De 0% a 60% casi no toma. */
export function bandaCumplimiento(pct: number): BandaCumplimiento {
  if (pct >= 80) return 'tomaron';
  if (pct > 60) return 'mejorar';
  return 'casi_no';
}

function nombrePrograma(nombre: string): string {
  const limpio = nombre.trim();
  return limpio || SIN_PROGRAMA;
}

function agrupar(fichas: FichaCumplimientoOficio[]): GrupoPrograma[] {
  const grupos = new Map<string, { programa: string; fichas: FichaEnPrograma[] }>();
  for (const ficha of fichas) {
    const visible = nombrePrograma(ficha.programaNombre);
    const clave = visible.toLocaleLowerCase('es');
    const grupo = grupos.get(clave) ?? { programa: visible, fichas: [] };
    grupo.fichas.push({
      numero: ficha.fichaNumero,
      jornada: ficha.jornadaNombre.trim() || 'Sin jornada',
      pct: ficha.pct,
    });
    grupos.set(clave, grupo);
  }
  const lista = [...grupos.values()];
  lista.sort((a, b) => a.programa.localeCompare(b.programa, 'es'));
  for (const grupo of lista) {
    grupo.fichas.sort((a, b) => a.numero.localeCompare(b.numero, 'es'));
  }
  return lista;
}

export function armarInformeCumplimiento(fichas: readonly FichaCumplimientoOficio[]): InformeCumplimiento {
  const activas = fichas.filter((ficha) => ficha.activa);
  const de = (banda: BandaCumplimiento) =>
    agrupar(activas.filter((ficha) => bandaCumplimiento(ficha.pct) === banda));
  return {
    totalActivas: activas.length,
    tomaron: de('tomaron'),
    mejorar: de('mejorar'),
    casiNo: de('casi_no'),
  };
}

export function periodoOficio(historico: boolean, desde: string, hasta: string): string {
  if (historico) return `desde el inicio de cada ficha hasta el ${hasta}`;
  return `del ${desde} al ${hasta}`;
}

export function parrafosInforme(totalActivas: number, periodo: string): string[] {
  return [
    `Por medio del presente oficio me permito informar el cumplimiento de la toma de asistencia por programa, ${periodo}. El total de fichas activas consideradas es ${totalActivas}.`,
    'El porcentaje corresponde a los días de formación en los que sí se registró la toma. Con 80% o más, tomaron asistencia. Entre 61% y 79%, les falta mejorar. De 0% a 60%, casi no toman asistencia. Un programa puede aparecer en más de un grupo cuando sus fichas quedan en porcentajes distintos.',
  ];
}

export function nombreArchivoInforme(fechaIso: string): string {
  return `oficio_cumplimiento_toma_asistencia_${fechaIso.slice(0, 10)}.pdf`;
}
