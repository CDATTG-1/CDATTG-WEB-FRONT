/**
 * La página distingue un enlace malo de una versión vieja de la aplicación.
 *
 * @author Cristian Deysdayr Jiménez
 */
import { describe, expect, it } from 'vitest';
import { claseFalloRuta } from './PaginaNoEncontrada';

describe('claseFalloRuta', () => {
  it('trata un modulo que ya no existe como version vieja', () => {
    const error = new Error('Failed to fetch dynamically imported module');
    expect(claseFalloRuta(error)).toBe('version');
  });

  it('el resto de fallos no se presentan como pagina inexistente', () => {
    expect(claseFalloRuta(new Error('otro'))).toBe('error');
  });
});
