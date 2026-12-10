import { useEffect, useRef, useState } from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { fetchLmsAula } from '../../services/lmsApi';
import type { LmsAulaDetalle } from '../../types/lms';

type Props = Readonly<{ fichaId: number; onClose: () => void }>;

export function LmsFichaDetalleModal({ fichaId, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [respuesta, setRespuesta] = useState<{
    fichaId: number;
    aula: LmsAulaDetalle | null;
    error: string;
  } | null>(null);
  const loading = respuesta?.fichaId !== fichaId;
  const aula = respuesta?.fichaId === fichaId ? respuesta.aula : null;
  const error = respuesta?.fichaId === fichaId ? respuesta.error : '';
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  useEffect(() => {
    let active = true;
    fetchLmsAula(fichaId)
      .then((data) => {
        if (active) setRespuesta({ fichaId, aula: data, error: '' });
      })
      .catch(() => {
        if (active) {
          setRespuesta({ fichaId, aula: null, error: 'No se pudo cargar la información del aula.' });
        }
      });
    return () => {
      active = false;
    };
  }, [fichaId]);

  return (
    <dialog
      ref={dialogRef}
      className="fixed inset-0 z-50 m-0 h-full max-h-none w-full max-w-none overflow-y-auto bg-black/60 p-3 backdrop:bg-transparent sm:p-6"
      aria-labelledby="lms-aula-detalle-titulo"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <section className="mx-auto mt-8 max-w-2xl rounded-xl bg-white p-6 shadow-xl dark:bg-gray-800">
        <header className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-primary-700 dark:text-primary-300">Aula LMS</p>
            <h2 id="lms-aula-detalle-titulo" className="mt-1 text-xl font-semibold text-gray-900 dark:text-white">
              Información de la ficha
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
            aria-label="Cerrar"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </header>

        {loading ? <p className="mt-6 text-sm text-gray-500">Cargando información…</p> : null}
        {error ? <p role="alert" className="mt-6 text-sm text-red-700">{error}</p> : null}
        {aula ? (
          <dl className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-900/50">
              <dt className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Número de ficha</dt>
              <dd className="mt-1 font-medium text-gray-900 dark:text-white">{aula.numero_ficha || fichaId}</dd>
            </div>
            <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-900/50">
              <dt className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Tipo de formación</dt>
              <dd className="mt-1 font-medium text-gray-900 dark:text-white">{aula.tipo_formacion || '—'}</dd>
            </div>
            <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-900/50 sm:col-span-2">
              <dt className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Programa</dt>
              <dd className="mt-1 font-medium text-gray-900 dark:text-white">{aula.nombre_programa || '—'}</dd>
            </div>
            <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-900/50">
              <dt className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Aprendices visibles</dt>
              <dd className="mt-1 font-medium text-gray-900 dark:text-white">{aula.aprendices.length}</dd>
            </div>
            <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-900/50">
              <dt className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Actividades</dt>
              <dd className="mt-1 font-medium text-gray-900 dark:text-white">{aula.actividades.length}</dd>
            </div>
          </dl>
        ) : null}
      </section>
    </dialog>
  );
}
