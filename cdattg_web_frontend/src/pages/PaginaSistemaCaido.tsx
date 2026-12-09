/**
 * Pantalla cuando el sistema no responde o deja de funcionar.
 *
 * @author Cristian Deysdayr Jiménez
 */
import { Component, type ReactNode } from 'react';
import { ArrowPathIcon } from '@heroicons/react/24/outline';
import LogoSena from '../../logo-sena-verde-complementario-svg-2022.svg';

function IconoAudifonos() {
  return (
    <svg viewBox="0 0 48 48" className="h-10 w-10 text-green-400" aria-hidden>
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        d="M10 26v-4a14 14 0 0 1 28 0v4"
      />
      <rect x="6" y="24" width="8" height="12" rx="3" fill="currentColor" />
      <rect x="34" y="24" width="8" height="12" rx="3" fill="currentColor" />
    </svg>
  );
}

export function cerrarSesionEIrAlLogin() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  localStorage.removeItem('user_roles');
  localStorage.removeItem('user_permissions');
  window.location.assign('/login');
}

export function PaginaSistemaCaido({ onReintentar }: { onReintentar?: () => void } = {}) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#04110c] px-4 py-8">
      <div className="pointer-events-none absolute -left-20 top-8 h-72 w-72 rounded-full bg-green-500/20 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-80 w-80 rounded-full bg-green-600/15 blur-3xl" />
      <section className="relative grid w-full max-w-5xl items-center gap-2 rounded-[28px] border border-green-500/25 bg-[#07140f]/95 p-4 shadow-[0_0_80px_rgba(34,197,94,0.18)] sm:p-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:p-8">
        <img
          src="/aprendiz-error.jpg"
          alt=""
          className="mx-auto w-full max-w-sm mix-blend-lighten lg:max-w-none"
        />
        <div className="px-2 pb-2 text-center sm:px-4 lg:text-left">
          <img src={LogoSena} alt="Logo SENA" className="mx-auto mb-3 h-16 w-16 lg:ml-auto lg:mr-2" />
          <p className="relative inline-block text-6xl font-black tracking-tight text-red-500 sm:text-7xl">
            Error
            <span className="absolute -right-4 top-2 hidden h-6 w-3 -rotate-12 border-r-4 border-red-500 sm:block" />
            <span className="absolute -right-7 top-5 hidden h-4 w-2 rotate-12 border-r-4 border-red-400 sm:block" />
          </p>
          <h1 className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">El sistema no está disponible</h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-300 lg:mx-0">
            No hay respuesta del servidor. Puede haberse caído o estar en mantenimiento. Espere un momento y vuelva a intentar.
          </p>
          <button
            type="button"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-red-600 px-7 py-3 text-sm font-bold text-white shadow-lg shadow-red-900/40 hover:bg-red-500"
            onClick={() => (onReintentar ? onReintentar() : window.location.reload())}
          >
            <ArrowPathIcon className="h-5 w-5" aria-hidden />
            Reintentar
          </button>
          <div className="mt-6 flex items-center gap-3 rounded-2xl border border-green-500/35 bg-black/40 px-4 py-3 text-left">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-green-500/40 bg-green-500/10">
              <IconoAudifonos />
            </span>
            <p className="text-sm text-slate-200">
              <span className="block text-base font-bold text-white">¿Necesitas ayuda?</span>
              Comunícate con el coordinador para reportar este inconveniente.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

type LimiteProps = { children: ReactNode };
type LimiteState = { caido: boolean };

export class LimiteErrorApp extends Component<LimiteProps, LimiteState> {
  state: LimiteState = { caido: false };

  static getDerivedStateFromError(): LimiteState {
    return { caido: true };
  }

  render() {
    if (this.state.caido) return <PaginaSistemaCaido />;
    return this.props.children;
  }
}
