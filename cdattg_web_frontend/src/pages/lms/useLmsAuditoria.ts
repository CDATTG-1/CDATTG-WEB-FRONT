import { useEffect, useState } from 'react';
import { buscarLmsAuditoria } from '../../services/lmsAuditoriaApi';
import type { LmsAuditoriaPersonaItem } from '../../types/lmsAuditoria';
import type { LmsAulaListItem } from '../../types/lms';

type Resultado = Readonly<{
  clave: string;
  fichas: LmsAulaListItem[];
  personas: LmsAuditoriaPersonaItem[];
  total: number;
}>;

type Fallo = Readonly<{ clave: string; mensaje: string }>;

export function useLmsAuditoria(q: string, page: number) {
  const clave = JSON.stringify([q, page]);
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const [fallo, setFallo] = useState<Fallo | null>(null);

  useEffect(() => {
    let activa = true;
    const timer = globalThis.setTimeout(() => {
      buscarLmsAuditoria(q, page)
        .then((data) => {
          if (!activa) return;
          setResultado({ clave, ...data });
          setFallo(null);
        })
        .catch(() => {
          if (activa) setFallo({ clave, mensaje: 'No se pudo buscar.' });
        });
    }, 300);
    return () => {
      activa = false;
      globalThis.clearTimeout(timer);
    };
  }, [clave, page, q]);

  return {
    fichas: resultado?.fichas ?? [],
    personas: resultado?.personas ?? [],
    total: resultado?.total ?? 0,
    loading: resultado?.clave !== clave && fallo?.clave !== clave,
    error: fallo?.clave === clave ? fallo.mensaje : '',
  };
}
