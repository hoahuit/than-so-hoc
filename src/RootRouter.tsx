import { Suspense, lazy, useEffect, useState } from 'react';

const App = lazy(() => import('./App.tsx'));
const AdminDashboard = lazy(() => import('./components/AdminDashboard.tsx'));

function isAdminPath(pathname: string): boolean {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  return normalized === '/admin' || normalized.startsWith('/admin/');
}

export function RootRouter() {
  const [pathname, setPathname] = useState<string>(() => window.location.pathname);

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateHome = () => {
    window.history.pushState(null, '', '/');
    setPathname('/');
  };

  return (
    <Suspense
      fallback={
        <div className="grid min-h-screen place-items-center bg-[#fbf4e7] text-sm font-semibold text-[#4A101D]">
          Đang tải...
        </div>
      }
    >
      {isAdminPath(pathname) ? <AdminDashboard onNavigateHome={navigateHome} /> : <App />}
    </Suspense>
  );
}
