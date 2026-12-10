/**
 * @module pages/lms/useLmsObjectUrl
 * @description URL temporal de un PDF para iframe o pestaña.
 * @author Cristian Deysdayr Jiménez
 */
import { useEffect, useState } from 'react';

/**
 * Crea y limpia el object URL del blob o archivo local.
 * @param {Blob | null} blob PDF en memoria.
 */
export function useLmsObjectUrl(blob: Blob | null): string {
  const [objectUrl, setObjectUrl] = useState<{ blob: Blob; url: string } | null>(null);
  useEffect(() => {
    if (!blob) return;
    const href = URL.createObjectURL(blob);
    const timer = globalThis.setTimeout(() => setObjectUrl({ blob, url: href }), 0);
    return () => {
      globalThis.clearTimeout(timer);
      URL.revokeObjectURL(href);
    };
  }, [blob]);
  return blob && objectUrl?.blob === blob ? objectUrl.url : '';
}
