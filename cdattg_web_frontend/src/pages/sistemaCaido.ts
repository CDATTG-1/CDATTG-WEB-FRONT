/**
 * Avisa cuando el servidor no responde, para mostrar la pantalla de sistema caído.
 *
 * @author Cristian Deysdayr Jiménez
 */
import axios from 'axios';

export const EVENTO_SISTEMA_CAIDO = 'cdattg:sistema-caido';

export function esCaidaDelSistema(error: unknown): boolean {
  if (!axios.isAxiosError(error) || error.code === 'ERR_CANCELED') return false;
  const status = error.response?.status;
  if (status == null) return true;
  return status === 502 || status === 503 || status === 504;
}

export function avisarSistemaCaido(): void {
  globalThis.dispatchEvent(new CustomEvent(EVENTO_SISTEMA_CAIDO));
}
