/**
 * Ventana para ver las fichas inactivas, editarlas, guardar el ZIP y archivarlas.
 *
 * @author Cristian Deysdayr Jiménez
 */
import { useEffect, useState } from 'react';
import { DocumentTextIcon, PencilSquareIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { FichaFormModal } from '../../components/FichaFormModal';
import { apiService } from '../../services/api';
import type { FichaCaracterizacionResponse } from '../../types';
import { axiosErrorMessage } from '../../utils/httpError';
import { FRASE_BORRAR_ACCESO, puedeConfirmarBorrar } from '../vigilancia/borrarAccesoFrase';
import { guardarZipRespaldo } from '../vigilancia/guardarZipRespaldo';
import { AvisoZipManual } from '../vigilancia/BorrarAccesoZipUi';
import { avisoAccesoAviso, avisoAccesoError, avisoAccesoOk } from '../vigilancia/vigilanciaAccesoAvisos';

export type FichaInactiva = {
  id: number;
  ficha: string;
  nombre: string;
  tipo: string;
  programa: string;
  sede: string;
  jornada: string;
  instructor: string;
  fecha_inicio: string;
  fecha_fin: string;
  origen: string;
  total_horas: string;
};

type Props = Readonly<{
  onCerrar: () => void;
}>;

const COLUMNAS = ['Ficha', 'Nombre', 'Tipo', 'Programa', 'Sede', 'Jornada', 'Instructor', 'Inicio', 'Fin', 'Origen', 'Editar'] as const;

function dato(valor: string): string {
  const texto = valor.trim();
  return texto || '—';
}

function fichaParaEditar(ficha: FichaInactiva): FichaCaracterizacionResponse {
  return {
    id: ficha.id,
    ficha: ficha.ficha,
    nombre: ficha.nombre,
    status: false,
    cantidad_aprendices: 0,
  };
}

/**
 * Muestro las fichas inactivas, dejo editarlas y borrarlas solo si el ZIP quedó guardado.
 */
export function FichasInactivasModal({ onCerrar }: Props) {
  const [fichas, setFichas] = useState<FichaInactiva[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');
  const [descargaOk, setDescargaOk] = useState(false);
  const [zipPendiente, setZipPendiente] = useState(false);
  const [paso, setPaso] = useState<0 | 1 | 2>(0);
  const [c1, setC1] = useState('');
  const [c2, setC2] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [editando, setEditando] = useState<FichaCaracterizacionResponse | null>(null);

  const cargar = async () => {
    setLoading(true);
    setError('');
    try {
      setFichas(await apiService.getFichasInactivas());
    } catch (e: unknown) {
      setError(axiosErrorMessage(e, 'No se pudieron leer las fichas inactivas.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void cargar();
  }, []);

  const bajarZip = async () => {
    setError('');
    setDescargaOk(false);
    setZipPendiente(false);
    setPaso(0);
    try {
      const r = await guardarZipRespaldo('fichas-inactivas.zip', async () => {
        const blob = await apiService.getFichasInactivasZip();
        if (blob.type.includes('json')) {
          throw new Error('No se pudo armar el ZIP.');
        }
        return blob;
      });
      if (r === 'guardado') {
        setDescargaOk(true);
        avisoAccesoOk('Copia ZIP lista', 'Ya puede borrar esas fichas.');
      } else if (r === 'pendiente_confirmar') {
        setZipPendiente(true);
        avisoAccesoAviso(
          'ZIP descargado',
          'Quedó en la carpeta Descargas. Márque la casilla cuando ya lo haya guardado.',
        );
      } else {
        setError('Cancelaste el guardado. Vuelve a descargar y pulsa Guardar.');
        avisoAccesoAviso('ZIP cancelado', 'Si canceló Guardar, baje de nuevo la copia.');
      }
    } catch (e: unknown) {
      const msg = axiosErrorMessage(e, 'No se pudo descargar el ZIP.');
      setError(msg);
      avisoAccesoError(msg);
    }
  };

  const eliminar = async () => {
    if (!descargaOk) {
      setError('Hay que guardar el ZIP antes de eliminar.');
      return;
    }
    setEnviando(true);
    setError('');
    try {
      const res = await apiService.borrarFichasInactivas({
        descarga_ok: true,
        confirmacion_1: c1,
        confirmacion_2: c2,
      });
      setOk(`Se archivaron ${res.eliminadas} fichas. Las personas siguen en el sistema.`);
      setPaso(0);
      setDescargaOk(false);
      setZipPendiente(false);
      setC1('');
      setC2('');
      await cargar();
    } catch (e: unknown) {
      setError(axiosErrorMessage(e, 'No se pudieron archivar las fichas.'));
    } finally {
      setEnviando(false);
    }
  };

  const hay = fichas.length > 0;
  const listo = puedeConfirmarBorrar(c1, c2);
  const editar = (ficha: FichaInactiva) => setEditando(fichaParaEditar(ficha));

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-2 sm:items-center sm:p-4">
      <button
        type="button"
        className="absolute inset-0 z-0 bg-black/50 backdrop-blur-[1px]"
        aria-label="Cerrar ventana"
        onClick={onCerrar}
      />
      <dialog
        open
        className="relative z-10 m-0 flex max-h-[92dvh] w-full min-w-0 max-w-6xl flex-col overflow-hidden rounded-xl border border-gray-200 bg-white p-0 shadow-2xl dark:border-gray-700 dark:bg-gray-800"
        aria-labelledby="titulo-fichas-inactivas"
      >
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-gray-200 px-4 py-3 sm:px-5 sm:py-4 dark:border-gray-700">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <DocumentTextIcon className="h-6 w-6 shrink-0 text-primary-600 dark:text-primary-400" aria-hidden />
              <h2 id="titulo-fichas-inactivas" className="text-lg font-bold text-gray-900 dark:text-white sm:text-xl">
                Fichas inactivas
              </h2>
            </div>
            <p className="mt-1 break-words text-sm text-gray-500 dark:text-gray-400">
              {loading ? 'Cargando…' : `${fichas.length} fichas. Incluye las apagadas a mano y las que vencieron por fecha.`}
            </p>
          </div>
          <button
            type="button"
            onClick={onCerrar}
            className="shrink-0 rounded-lg p-2 text-gray-500 transition-colors hover:bg-gray-100 dark:hover:bg-gray-700"
            aria-label="Cerrar"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        <div className="min-h-0 min-w-0 flex-1 overflow-auto">
          <ul className="space-y-3 p-3 md:hidden">
            {fichas.map((ficha) => (
              <li key={ficha.id} className="rounded-xl border border-gray-200 p-4 dark:border-gray-600">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-mono text-base font-bold text-primary-800 dark:text-primary-200">{ficha.ficha}</p>
                    <p className="mt-1 break-words text-sm font-semibold leading-snug text-gray-900 dark:text-white">{dato(ficha.programa)}</p>
                    <p className="mt-1 break-words text-sm leading-snug text-gray-600 dark:text-gray-300">{dato(ficha.nombre)}</p>
                  </div>
                  <span className="shrink-0 whitespace-nowrap rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600 dark:bg-gray-700 dark:text-gray-300">
                    {ficha.origen}
                  </span>
                </div>
                <dl className="mt-3 space-y-2 text-sm">
                  <div>
                    <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">Tipo</dt>
                    <dd className="break-words text-gray-700 dark:text-gray-200">{dato(ficha.tipo)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">Sede</dt>
                    <dd className="break-words text-gray-700 dark:text-gray-200">{dato(ficha.sede)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">Jornada</dt>
                    <dd className="break-words text-gray-700 dark:text-gray-200">{dato(ficha.jornada)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">Instructor</dt>
                    <dd className="break-words text-gray-700 dark:text-gray-200">{dato(ficha.instructor)}</dd>
                  </div>
                  <div className="flex flex-wrap gap-4">
                    <div>
                      <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">Inicio</dt>
                      <dd className="text-gray-700 dark:text-gray-200">{dato(ficha.fecha_inicio)}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">Fin</dt>
                      <dd className="text-gray-700 dark:text-gray-200">{dato(ficha.fecha_fin)}</dd>
                    </div>
                  </div>
                </dl>
                <button
                  type="button"
                  className="mt-4 inline-flex min-h-11 items-center gap-1 rounded-lg px-3 text-gray-600 hover:bg-gray-100 hover:text-primary-600 dark:text-gray-300 dark:hover:bg-gray-700 dark:hover:text-primary-400"
                  onClick={() => editar(ficha)}
                >
                  <PencilSquareIcon className="h-5 w-5" />
                  Editar
                </button>
              </li>
            ))}
          </ul>
          <table className="hidden min-w-full text-left text-sm md:table">
            <thead className="sticky top-0 bg-gray-50 text-xs uppercase tracking-wide text-gray-500 dark:bg-gray-900/60 dark:text-gray-400">
              <tr>
                {COLUMNAS.map((col) => (
                  <th key={col} className="px-3 py-3 font-medium">{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {fichas.map((ficha) => (
                <tr key={ficha.id} className="border-t border-gray-100 text-gray-700 dark:border-gray-700 dark:text-gray-200">
                  <td className="whitespace-nowrap px-3 py-2 font-mono font-semibold text-primary-800 dark:text-primary-200">{ficha.ficha}</td>
                  <td className="max-w-[12rem] break-words px-3 py-2">{dato(ficha.nombre)}</td>
                  <td className="whitespace-nowrap px-3 py-2">{dato(ficha.tipo)}</td>
                  <td className="max-w-[16rem] break-words px-3 py-2">{dato(ficha.programa)}</td>
                  <td className="max-w-[10rem] break-words px-3 py-2">{dato(ficha.sede)}</td>
                  <td className="max-w-[10rem] break-words px-3 py-2">{dato(ficha.jornada)}</td>
                  <td className="max-w-[14rem] break-words px-3 py-2">{dato(ficha.instructor)}</td>
                  <td className="px-3 py-2 whitespace-nowrap">{ficha.fecha_inicio || '—'}</td>
                  <td className="px-3 py-2 whitespace-nowrap">{ficha.fecha_fin || '—'}</td>
                  <td className="px-3 py-2 whitespace-nowrap">
                    <span className="inline-block whitespace-nowrap rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600 dark:bg-gray-700 dark:text-gray-300">
                      {ficha.origen}
                    </span>
                  </td>
                  <td className="px-3 py-2">
                    <button
                      type="button"
                      className="inline-flex min-h-11 items-center gap-1 rounded-lg px-2 text-gray-500 transition-colors hover:bg-gray-100 hover:text-primary-600 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-primary-400"
                      title="Editar ficha"
                      onClick={() => editar(ficha)}
                    >
                      <PencilSquareIcon className="h-5 w-5" />
                      <span className="text-sm">Editar</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && fichas.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-gray-500 dark:text-gray-400">No hay fichas inactivas.</p>
          ) : null}
        </div>

        <div className="shrink-0 space-y-3 border-t border-gray-200 bg-gray-50 px-4 py-3 sm:px-5 sm:py-4 dark:border-gray-700 dark:bg-gray-900/50">
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            {hay ? (
              <button
                type="button"
                aria-pressed={descargaOk}
                className="min-h-11 rounded-lg bg-green-700 px-4 py-2 text-sm font-semibold text-white hover:bg-green-800"
                onClick={() => void bajarZip()}
              >
                {descargaOk ? 'Copia ZIP lista' : 'Guardar copia ZIP'}
              </button>
            ) : null}
            {descargaOk && hay && paso === 0 ? (
              <button type="button" className="min-h-11 rounded-lg bg-red-700 px-4 py-2 text-sm text-white" onClick={() => setPaso(1)}>
                Borrar esas fichas
              </button>
            ) : null}
          </div>
          <AvisoZipManual descargaOk={descargaOk} zipPendiente={zipPendiente} onMarcar={setDescargaOk} />
          {paso === 1 ? (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 dark:border-amber-700 dark:bg-amber-950/40">
              <p className="text-sm text-gray-800 dark:text-gray-100">
                Se van a archivar <strong>{fichas.length}</strong> fichas inactivas. Las personas siguen en el sistema.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" className="btn-primary" onClick={() => setPaso(2)}>Continuar</button>
                <button type="button" className="btn-secondary" onClick={() => setPaso(0)}>Cancelar</button>
              </div>
            </div>
          ) : null}
          {paso === 2 ? (
            <div className="rounded-xl border border-red-300 bg-red-50 p-4 dark:border-red-800 dark:bg-red-950/40">
              <p className="text-sm text-gray-800 dark:text-gray-100">Escribe <strong>{FRASE_BORRAR_ACCESO}</strong> en las dos cajas.</p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                <input className="input-field" aria-label="Primera palabra ELIMINAR" value={c1} onChange={(e) => setC1(e.target.value)} placeholder={FRASE_BORRAR_ACCESO} />
                <input className="input-field" aria-label="Segunda palabra ELIMINAR" value={c2} onChange={(e) => setC2(e.target.value)} placeholder={FRASE_BORRAR_ACCESO} />
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" className="btn-primary" disabled={!listo || enviando} onClick={() => void eliminar()}>
                  {enviando ? 'Eliminando…' : 'Eliminar'}
                </button>
                <button type="button" className="btn-secondary" disabled={enviando} onClick={() => setPaso(0)}>Cancelar</button>
              </div>
            </div>
          ) : null}
          {error ? <p className="text-sm text-red-600 dark:text-red-300">{error}</p> : null}
          {ok ? <p className="text-sm text-green-700 dark:text-green-300">{ok}</p> : null}
        </div>
      </dialog>

      <FichaFormModal
        open={editando !== null}
        onClose={() => setEditando(null)}
        editing={editando}
        onSaved={() => {
          setEditando(null);
          void cargar();
        }}
        inputIdPrefix="fichas-inactivas"
      />
    </div>
  );
}
