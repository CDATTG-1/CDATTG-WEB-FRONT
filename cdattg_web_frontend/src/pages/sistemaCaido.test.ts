/**
 * Solo una caída del servidor debe abrir la pantalla de sistema caído.
 *
 * @author Cristian Deysdayr Jiménez
 */
import { describe, expect, it } from 'vitest';
import axios from 'axios';
import { esCaidaDelSistema } from './sistemaCaido';

describe('esCaidaDelSistema', () => {
  it('reconoce cuando no hay respuesta del servidor', () => {
    const error = new axios.AxiosError('Network Error', 'ERR_NETWORK');
    expect(esCaidaDelSistema(error)).toBe(true);
  });

  it('no confunde un dato que no existe con el sistema caido', () => {
    const error = new axios.AxiosError('missing');
    error.response = { status: 404, data: {}, headers: {}, config: {} } as axios.AxiosResponse;
    expect(esCaidaDelSistema(error)).toBe(false);
  });
});
