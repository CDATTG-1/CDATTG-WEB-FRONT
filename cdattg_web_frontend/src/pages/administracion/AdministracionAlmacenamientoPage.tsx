/**
 * Pantalla de consumo de Supabase y consulta de fichas inactivas.
 *
 * @author Cristian Deysdayr Jiménez
 */
import { useCallback, useEffect, useState } from 'react';
import { CircleStackIcon } from '@heroicons/react/24/outline';
import { apiService } from '../../services/api';
import { axiosErrorMessage } from '../../utils/httpError';
import { useAuth } from '../../context/AuthContext';
import { hasAnyRole } from '../../utils/roles';
import { FichasInactivasModal } from './FichasInactivasModal';

const ROLES_ADMIN = ['SUPER ADMINISTRADOR', 'ADMINISTRADOR', 'COORDINADOR'] as const;
const REFRESCO_MS = 20000;

type Recurso = {
  clave: string;
  nombre: string;
  incluido_bytes: number;
  consumido_bytes: number;
};

function formatoBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 MB';
  const mb = bytes / (1024 * 1024);
  if (mb < 1024) return `${mb.toFixed(1)} MB`;
  return `${(mb / 1024).toFixed(2)} GB`;
}

function porcentaje(consumido: number, incluido: number): number {
  if (incluido <= 0) return 0;
  return Math.min(100, (consumido / incluido) * 100);
}

export function AdministracionAlmacenamientoPage() {
  const { roles } = useAuth();
  const canManage = hasAnyRole(roles, [...ROLES_ADMIN]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actualizado, setActualizado] = useState('');
  const [recursos, setRecursos] = useState<Recurso[]>([]);
  const [modal, setModal] = useState(false);

  const cargar = useCallback(async () => {
    setError('');
    try {
      const data = await apiService.getAlmacenamiento();
      setRecursos(data.recursos);
      setActualizado(data.actualizado_en);
    } catch (e: unknown) {
      setError(axiosErrorMessage(e, 'No se pudo leer el almacenamiento.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!canManage) {
      setLoading(false);
      return;
    }
    void cargar();
    const timer = window.setInterval(() => {
      void cargar();
    }, REFRESCO_MS);
    return () => window.clearInterval(timer);
  }, [canManage, cargar]);

  if (!canManage) {
    return (
      <div className="p-6">
        <p className="text-sm text-gray-600 dark:text-gray-400">No tiene permisos para administrar esta sección.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-100 text-primary-700 dark:bg-primary-900/40 dark:text-primary-300">
            <CircleStackIcon className="h-6 w-6" aria-hidden />
          </span>
          <div>
            <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-100">Almacenamiento</h1>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Lo que incluye Supabase y, en rojo, lo que este proyecto ya consumió. Se actualiza solo.
            </p>
          </div>
        </div>
        <button type="button" className="btn-primary" onClick={() => setModal(true)}>
          Consultar fichas inactivas
        </button>
      </div>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      {loading ? <p className="text-sm text-gray-500">Cargando…</p> : null}

      <div className="grid gap-4 md:grid-cols-3">
        {recursos.map((recurso) => {
          const parte = porcentaje(recurso.consumido_bytes, recurso.incluido_bytes);
          return (
            <article key={recurso.clave} className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
              <h2 className="text-sm font-medium text-gray-500 dark:text-gray-400">{recurso.nombre}</h2>
              <p className="mt-2 text-sm text-gray-700 dark:text-gray-200">
                Incluido: {formatoBytes(recurso.incluido_bytes)}
              </p>
              <p className="text-lg font-semibold text-red-600">
                Consumido: {formatoBytes(recurso.consumido_bytes)}
              </p>
              <div className="mt-3 h-3 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700" aria-hidden>
                <div className="h-full rounded-full bg-red-600" style={{ width: `${parte}%` }} />
              </div>
              <p className="mt-2 text-xs text-red-600">{parte.toFixed(1)}% consumido</p>
            </article>
          );
        })}
      </div>

      {actualizado ? (
        <p className="text-xs text-gray-500">Última lectura: {new Date(actualizado).toLocaleString()}</p>
      ) : null}

      {modal ? <FichasInactivasModal onCerrar={() => setModal(false)} /> : null}
    </div>
  );
}
