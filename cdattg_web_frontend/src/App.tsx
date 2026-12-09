import { Suspense, useEffect, useState } from 'react';
import { RouterProvider } from 'react-router-dom';
import { RouteLoadingFallback } from './components/RouteLoadingFallback';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { BreadcrumbProvider } from './navigation/breadcrumb';
import { EVENTO_SISTEMA_CAIDO } from './pages/sistemaCaido';
import { LimiteErrorApp, PaginaSistemaCaido } from './pages/PaginaSistemaCaido';
import { appRouter } from './routes/router';

function AvisoSistemaCaido() {
  const [caido, setCaido] = useState(false);
  useEffect(() => {
    const mostrar = () => setCaido(true);
    globalThis.addEventListener(EVENTO_SISTEMA_CAIDO, mostrar);
    return () => globalThis.removeEventListener(EVENTO_SISTEMA_CAIDO, mostrar);
  }, []);
  if (!caido) return null;
  return (
    <div className="fixed inset-0 z-[80]">
      <PaginaSistemaCaido />
    </div>
  );
}

function App() {
  return (
    <LimiteErrorApp>
      <ThemeProvider>
        <AuthProvider>
          <BreadcrumbProvider>
            <Suspense fallback={<RouteLoadingFallback />}>
              <RouterProvider router={appRouter} />
            </Suspense>
            <AvisoSistemaCaido />
          </BreadcrumbProvider>
        </AuthProvider>
      </ThemeProvider>
    </LimiteErrorApp>
  );
}

export default App;
