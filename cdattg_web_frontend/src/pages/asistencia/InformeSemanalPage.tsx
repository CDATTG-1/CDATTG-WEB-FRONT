import { useCallback, useEffect, useState } from 'react';
import { apiService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { axiosErrorMessage } from '../../utils/httpError';
import { formatFechaVista, formatNumero, hoyISOColombia } from '../../utils/formatFecha';
import type { InformeSemanalGrupo, InformeSemanalResponse } from '../../types';
import { cargoGeneradorDesdeRoles } from '../bienestar/alertas-consecutivas/oficioSenaAlertasTexto';
import { generarOficioCumplimientoPdf } from '../asistencia-analisis/oficioCumplimientoPdf';
import { periodoOficio, type InformeCumplimiento } from '../asistencia-analisis/oficioCumplimientoTexto';

function aOficio(informe: InformeSemanalResponse): InformeCumplimiento {
  return {
    totalActivas: informe.total_activas,
    tomaron: informe.tomaron,
    mejorar: informe.mejorar,
    casiNo: informe.casi_no,
  };
}

function contarFichas(grupos: InformeSemanalGrupo[]): number {
  return grupos.reduce((total, grupo) => total + grupo.fichas.length, 0);
}

/**
 * Informe de la semana anterior y los correos que lo reciben el lunes a las 8:30.
 * El PDF se arma en el navegador. El servidor no guarda el archivo.
 *
 * @author Cristian Deysdayr Jiménez
 */
export function InformeSemanalPage() {
  const { roles, user } = useAuth();
  const [informe, setInforme] = useState<InformeSemanalResponse | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [correo, setCorreo] = useState('');
  const [editando, setEditando] = useState<number | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [oficioGenerando, setOficioGenerando] = useState(false);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError('');
    try {
      setInforme(await apiService.getInformeSemanal());
    } catch (err) {
      setError(axiosErrorMessage(err, 'No fue posible cargar el informe semanal.'));
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  async function guardarCorreo() {
    const texto = correo.trim();
    if (!texto) return;
    setGuardando(true);
    setError('');
    try {
      if (editando == null) {
        await apiService.crearCorreoInformeSemanal(texto);
      } else {
        await apiService.actualizarCorreoInformeSemanal(editando, texto);
      }
      setCorreo('');
      setEditando(null);
      await cargar();
    } catch (err) {
      setError(axiosErrorMessage(err, 'No fue posible guardar el correo.'));
    } finally {
      setGuardando(false);
    }
  }

  async function quitarCorreo(id: number) {
    setError('');
    try {
      await apiService.eliminarCorreoInformeSemanal(id);
      if (editando === id) {
        setEditando(null);
        setCorreo('');
      }
      await cargar();
    } catch (err) {
      setError(axiosErrorMessage(err, 'No fue posible quitar el correo.'));
    }
  }

  function descargar() {
    if (!informe || !user) {
      setError('No hay sesión activa para firmar el oficio.');
      return;
    }
    setError('');
    setOficioGenerando(true);
    const desde = formatFechaVista(informe.desde);
    const hasta = formatFechaVista(informe.hasta);
    void generarOficioCumplimientoPdf({
      informe: aOficio(informe),
      periodo: periodoOficio(false, desde, hasta),
      generadorNombre: user.full_name?.trim() || user.email,
      generadorCargo: cargoGeneradorDesdeRoles(roles),
      fechaOficioIso: hoyISOColombia(),
    })
      .catch(() => setError('No fue posible generar el oficio PDF.'))
      .finally(() => setOficioGenerando(false));
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Informe semanal</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Semana anterior, de lunes a sábado. El mismo cumplimiento del panel analítico.
            El lunes a las 8:30 a. m. se envía este informe en el correo y el oficio PDF va adjunto. Ni el correo ni la descarga se guardan.
          </p>
        </div>
        <button
          type="button"
          disabled={cargando || oficioGenerando || (informe?.total_activas ?? 0) === 0}
          onClick={descargar}
          className="px-3 py-2 rounded-lg border border-primary-600 text-sm font-medium text-primary-700 hover:bg-primary-50 disabled:opacity-50 dark:text-primary-300 dark:hover:bg-primary-900/30"
        >
          {oficioGenerando ? 'Generando oficio…' : 'Descargar PDF'}
        </button>
      </div>

      {error ? (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </p>
      ) : null}

      <section className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
        {cargando && !informe ? (
          <p className="text-sm text-gray-500">Cargando la semana…</p>
        ) : (
          <>
            <p className="text-sm text-gray-700 dark:text-gray-200">
              Del {formatFechaVista(informe?.desde)} al {formatFechaVista(informe?.hasta)}. Fichas activas:{' '}
              <strong>{formatNumero(informe?.total_activas ?? 0)}</strong>
            </p>
            <ul className="mt-3 grid gap-2 text-sm text-gray-600 dark:text-gray-300 sm:grid-cols-3">
              <li>Tomaron asistencia: {formatNumero(contarFichas(informe?.tomaron ?? []))}</li>
              <li>Les falta mejorar: {formatNumero(contarFichas(informe?.mejorar ?? []))}</li>
              <li>Casi no toman: {formatNumero(contarFichas(informe?.casi_no ?? []))}</li>
            </ul>
            {informe?.ultimo_envio ? (
              <p className="mt-3 text-sm text-gray-500">Último envío: {informe.ultimo_envio}</p>
            ) : (
              <p className="mt-3 text-sm text-gray-500">Todavía no se ha enviado un informe.</p>
            )}
            {informe && !informe.correo_listo ? (
              <p className="mt-2 text-sm text-amber-700 dark:text-amber-300">
                El envío automático espera a que el correo del sistema tenga remitente. La descarga sí está disponible.
              </p>
            ) : null}
          </>
        )}
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Correos que reciben el informe</h2>
        <form
          className="mt-3 flex flex-wrap gap-2"
          onSubmit={(evento) => {
            evento.preventDefault();
            void guardarCorreo();
          }}
        >
          <input
            type="email"
            required
            value={correo}
            onChange={(evento) => setCorreo(evento.target.value)}
            placeholder="correo@ejemplo.com"
            className="min-w-[16rem] flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800"
          />
          <button
            type="submit"
            disabled={guardando}
            className="rounded-lg bg-primary-600 px-3 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            {editando == null ? 'Agregar' : 'Guardar'}
          </button>
          {editando != null ? (
            <button
              type="button"
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600"
              onClick={() => {
                setEditando(null);
                setCorreo('');
              }}
            >
              Cancelar
            </button>
          ) : null}
        </form>
        <ul className="mt-4 divide-y divide-gray-100 dark:divide-gray-800">
          {(informe?.correos ?? []).length === 0 ? (
            <li className="py-2 text-sm text-gray-500">Todavía no hay correos. Sin ellos el lunes no se envía nada.</li>
          ) : (
            informe?.correos.map((fila) => (
              <li key={fila.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                <span className="text-gray-800 dark:text-gray-100">{fila.correo}</span>
                <span className="flex gap-2">
                  <button
                    type="button"
                    className="text-primary-700 dark:text-primary-300"
                    onClick={() => {
                      setEditando(fila.id);
                      setCorreo(fila.correo);
                    }}
                  >
                    Editar
                  </button>
                  <button type="button" className="text-red-700 dark:text-red-300" onClick={() => void quitarCorreo(fila.id)}>
                    Quitar
                  </button>
                </span>
              </li>
            ))
          )}
        </ul>
      </section>
    </div>
  );
}
