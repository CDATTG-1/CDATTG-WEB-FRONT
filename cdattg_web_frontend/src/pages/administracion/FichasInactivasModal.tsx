/**
 * Ventana para ver las fichas inactivas, guardar el ZIP y archivarlas después.
 *
 * @author Cristian Deysdayr Jiménez
 */
import { useEffect, useState } from 'react';
import { apiService } from '../../services/api';
import { axiosErrorMessage } from '../../utils/httpError';
import { FRASE_BORRAR_ACCESO, puedeConfirmarBorrar } from '../vigilancia/borrarAccesoFrase';
import { guardarZipRespaldo } from '../vigilancia/guardarZipRespaldo';
import { AvisoZipManual, btnZip } from '../vigilancia/BorrarAccesoZipUi';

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

/**
 * Muestro las fichas inactivas y dejo borrarlas solo si el ZIP quedó guardado.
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
      const blob = await apiService.getFichasInactivasZip();
      if (blob.type.includes('json')) {
        setError('No se pudo armar el ZIP.');
        return;
      }
      const r = await guardarZipRespaldo(blob, 'fichas-inactivas.zip');
      if (r === 'guardado') setDescargaOk(true);
      else if (r === 'pendiente_confirmar') setZipPendiente(true);
      else setError('Cancelaste el guardado. Vuelve a descargar y pulsa Guardar.');
    } catch (e: unknown) {
      setError(axiosErrorMessage(e, 'No se pudo descargar el ZIP.'));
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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-fichas-inactivas"
        className="flex max-h-[90vh] w-full max-w-6xl flex-col rounded-xl bg-white shadow-xl dark:bg-gray-900"
      >
        <header className="flex items-start justify-between gap-3 border-b border-gray-200 px-4 py-3 dark:border-gray-700">
          <div>
            <h2 id="titulo-fichas-inactivas" className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Fichas inactivas
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              {loading ? 'Cargando…' : `${fichas.length} fichas. Incluye las apagadas a mano y las que vencieron por fecha.`}
            </p>
          </div>
          <button type="button" className="rounded-lg border px-3 py-1 text-sm" onClick={onCerrar}>
            Cerrar
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="sticky top-0 bg-gray-50 text-gray-500 dark:bg-gray-800">
              <tr>
                {['Ficha', 'Nombre', 'Tipo', 'Programa', 'Sede', 'Jornada', 'Instructor', 'Inicio', 'Fin', 'Origen', 'Horas'].map((col) => (
                  <th key={col} className="px-3 py-2 font-medium">{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {fichas.map((ficha) => (
                <tr key={ficha.id} className="border-t border-gray-100 dark:border-gray-800">
                  <td className="px-3 py-2 font-medium">{ficha.ficha}</td>
                  <td className="px-3 py-2">{ficha.nombre || '—'}</td>
                  <td className="px-3 py-2">{ficha.tipo || '—'}</td>
                  <td className="px-3 py-2">{ficha.programa || '—'}</td>
                  <td className="px-3 py-2">{ficha.sede || '—'}</td>
                  <td className="px-3 py-2">{ficha.jornada || '—'}</td>
                  <td className="px-3 py-2">{ficha.instructor || '—'}</td>
                  <td className="px-3 py-2">{ficha.fecha_inicio || '—'}</td>
                  <td className="px-3 py-2">{ficha.fecha_fin || '—'}</td>
                  <td className="px-3 py-2">{ficha.origen}</td>
                  <td className="px-3 py-2">{ficha.total_horas || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <footer className="space-y-3 border-t border-gray-200 px-4 py-3 dark:border-gray-700">
          <div className="flex flex-wrap gap-2">
            {hay ? (
              <button type="button" aria-pressed={descargaOk} className={btnZip(descargaOk)} onClick={() => void bajarZip()}>
                {descargaOk ? 'Copia ZIP lista' : 'Guardar copia ZIP'}
              </button>
            ) : null}
            {descargaOk && hay && paso === 0 ? (
              <button type="button" className="rounded-lg bg-red-700 px-4 py-2 text-sm text-white" onClick={() => setPaso(1)}>
                Borrar esas fichas
              </button>
            ) : null}
          </div>
          <AvisoZipManual descargaOk={descargaOk} zipPendiente={zipPendiente} onMarcar={setDescargaOk} />
          {paso === 1 ? (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 dark:border-amber-700 dark:bg-amber-950/40">
              <p className="text-sm">
                Se van a archivar <strong>{fichas.length}</strong> fichas inactivas. Las personas siguen en el sistema.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" className="btn-primary" onClick={() => setPaso(2)}>Continuar</button>
                <button type="button" className="rounded-lg border px-4 py-2 text-sm" onClick={() => setPaso(0)}>Cancelar</button>
              </div>
            </div>
          ) : null}
          {paso === 2 ? (
            <div className="rounded-xl border border-red-300 bg-red-50 p-4 dark:border-red-800 dark:bg-red-950/40">
              <p className="text-sm">Escribe <strong>{FRASE_BORRAR_ACCESO}</strong> en las dos cajas.</p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                <input className="input-field" aria-label="Primera palabra ELIMINAR" value={c1} onChange={(e) => setC1(e.target.value)} placeholder={FRASE_BORRAR_ACCESO} />
                <input className="input-field" aria-label="Segunda palabra ELIMINAR" value={c2} onChange={(e) => setC2(e.target.value)} placeholder={FRASE_BORRAR_ACCESO} />
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" className="btn-primary" disabled={!listo || enviando} onClick={() => void eliminar()}>
                  {enviando ? 'Eliminando…' : 'Eliminar'}
                </button>
                <button type="button" className="rounded-lg border px-4 py-2 text-sm" disabled={enviando} onClick={() => setPaso(0)}>Cancelar</button>
              </div>
            </div>
          ) : null}
          {error ? <p className="text-sm text-red-600">{error}</p> : null}
          {ok ? <p className="text-sm text-green-700">{ok}</p> : null}
        </footer>
      </div>
    </div>
  );
}
