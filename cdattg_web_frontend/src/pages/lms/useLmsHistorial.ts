import { useEffect, useState } from 'react';
import { fetchLmsHistorial } from '../../services/lmsHistorialApi';
import { axiosErrorMessage } from '../../utils/httpError';
import type { LmsHistorialFila } from '../../types/lms';

type Resultado = Readonly<{ fichaId: number; filas: LmsHistorialFila[] }>;
type Fallo = Readonly<{ fichaId: number; mensaje: string }>;

export function useLmsHistorial(fichaId: number) {
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const [fallo, setFallo] = useState<Fallo | null>(null);

  useEffect(() => {
    let activa = true;
    fetchLmsHistorial(fichaId)
      .then((filas) => {
        if (!activa) return;
        setResultado({ fichaId, filas });
        setFallo(null);
      })
      .catch((cause: unknown) => {
        if (activa) {
          setFallo({ fichaId, mensaje: axiosErrorMessage(cause, 'No se pudo cargar el historial') });
        }
      });
    return () => {
      activa = false;
    };
  }, [fichaId]);

  return {
    filas: resultado?.fichaId === fichaId ? resultado.filas : [],
    loading: resultado?.fichaId !== fichaId && fallo?.fichaId !== fichaId,
    error: fallo?.fichaId === fichaId ? fallo.mensaje : '',
  };
}
