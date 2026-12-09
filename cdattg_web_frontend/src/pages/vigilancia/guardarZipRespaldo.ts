/**
 * Guardo el ZIP en el disco. Si cancelan la ventana, no cuento la descarga.
 *
 * @author Cristian Deysdayr Jiménez
 */
import { descargarBlob } from './descargarBlob';

export type ResultadoGuardarZip = 'guardado' | 'cancelado' | 'pendiente_confirmar';

type FilePickerWindow = Window & {
  showSaveFilePicker?: (opts: {
    suggestedName: string;
    types: { description: string; accept: Record<string, string[]> }[];
  }) => Promise<{
    createWritable: () => Promise<{ write: (data: Blob) => Promise<void>; close: () => Promise<void> }>;
  }>;
};

function esAborto(err: unknown): boolean {
  return typeof err === 'object' && err !== null && 'name' in err && (err as { name: string }).name === 'AbortError';
}

function esVentanaBloqueada(err: unknown): boolean {
  const texto = err instanceof Error ? err.message : '';
  return texto.toLowerCase().includes('user activation') || texto.toLowerCase().includes('showsavefilepicker');
}

async function bajarDirecto(nombre: string, armar: () => Promise<Blob>): Promise<ResultadoGuardarZip> {
  descargarBlob(await armar(), nombre);
  return 'pendiente_confirmar';
}

/**
 * Pido la carpeta antes de armar el ZIP. Si el navegador no deja elegir,
 * el archivo baja a Descargas y hay que confirmarlo a mano.
 */
export async function guardarZipRespaldo(nombre: string, armar: () => Promise<Blob>): Promise<ResultadoGuardarZip> {
  const win = globalThis as unknown as FilePickerWindow;
  if (typeof win.showSaveFilePicker !== 'function') {
    return bajarDirecto(nombre, armar);
  }
  let handle: Awaited<ReturnType<NonNullable<FilePickerWindow['showSaveFilePicker']>>>;
  try {
    handle = await win.showSaveFilePicker({
      suggestedName: nombre,
      types: [{ description: 'ZIP', accept: { 'application/zip': ['.zip'] } }],
    });
  } catch (err: unknown) {
    if (esAborto(err)) return 'cancelado';
    if (esVentanaBloqueada(err)) return bajarDirecto(nombre, armar);
    throw new Error('No se pudo abrir la ventana para guardar el ZIP. Intente de nuevo.');
  }
  const blob = await armar();
  const w = await handle.createWritable();
  await w.write(blob);
  await w.close();
  return 'guardado';
}
