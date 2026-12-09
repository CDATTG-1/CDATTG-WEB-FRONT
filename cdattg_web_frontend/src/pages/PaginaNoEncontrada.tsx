/**
 * Pantalla cuando la dirección no existe o la vista no pudo abrirse.
 *
 * @author Cristian Deysdayr Jiménez
 */
import { isRouteErrorResponse, Link, useRouteError } from 'react-router-dom';

type ClaseFallo = 'no-encontrada' | 'version' | 'error';

export function claseFalloRuta(error: unknown): ClaseFallo {
  if (isRouteErrorResponse(error) && error.status === 404) return 'no-encontrada';
  const texto = error instanceof Error ? error.message : String(error ?? '');
  if (/dynamically imported module|Importing a module script failed|Loading chunk|Failed to fetch/i.test(texto)) {
    return 'version';
  }
  return 'error';
}

function Cuerpo({
  codigo,
  titulo,
  texto,
  recargar,
}: {
  codigo: string;
  titulo: string;
  texto: string;
  recargar?: boolean;
}) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md text-center">
        <p className="text-5xl font-extrabold text-primary-800 dark:text-primary-300">{codigo}</p>
        <h1 className="mt-4 text-2xl font-bold text-gray-900 dark:text-white">{titulo}</h1>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">{texto}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {recargar ? (
            <button type="button" className="btn-primary" onClick={() => window.location.reload()}>
              Recargar
            </button>
          ) : null}
          <Link to="/" className="btn-secondary">
            Ir al inicio
          </Link>
        </div>
      </div>
    </div>
  );
}

export function PaginaNoEncontrada() {
  return (
    <Cuerpo
      codigo="404"
      titulo="Esta página no existe"
      texto="La dirección no corresponde a ninguna pantalla. Revise el enlace o vuelva al inicio."
    />
  );
}

export function PaginaErrorRuta() {
  const error = useRouteError();
  const clase = claseFalloRuta(error);
  if (clase === 'no-encontrada') return <PaginaNoEncontrada />;
  if (clase === 'version') {
    return (
      <Cuerpo
        codigo="404"
        titulo="Esta pantalla no cargó"
        texto="La aplicación se actualizó y esta pestaña quedó con una versión vieja. Recargue para continuar."
        recargar
      />
    );
  }
  return (
    <Cuerpo
      codigo="Error"
      titulo="No se pudo abrir esta pantalla"
      texto="Ocurrió un fallo al mostrarla. Vuelva al inicio o recargue la página."
      recargar
    />
  );
}
