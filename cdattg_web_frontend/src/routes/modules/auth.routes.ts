import { createElement } from 'react';
import type { RouteObject } from 'react-router-dom';
import { RouteLoadingFallback } from '../../components/RouteLoadingFallback';
import { PaginaErrorRuta } from '../../pages/PaginaNoEncontrada';
import { PaginaSistemaCaido } from '../../pages/PaginaSistemaCaido';

export const authRoutes: RouteObject[] = [
  { path: '/sistema-no-disponible', Component: PaginaSistemaCaido },
  {
    path: '/login',
    errorElement: createElement(PaginaErrorRuta),
    hydrateFallbackElement: createElement(RouteLoadingFallback),
    lazy: async () => {
      const { Login } = await import('../../pages/Login');
      return { Component: Login };
    },
  },
];
