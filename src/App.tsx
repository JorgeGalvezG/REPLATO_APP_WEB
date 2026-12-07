import { useEffect } from 'react';
import { ArrowRight, ShieldAlert } from 'lucide-react';
import { StoreProvider, useStore } from './lib/store';
import { ToastProvider } from './components/Toast';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { useRoute, navigate } from './lib/router';
import { Home } from './pages/Home';
import { HowItWorks } from './pages/HowItWorks';
import { LoginPage } from './pages/LoginPage';
import { DonationDetailPage } from './pages/DonationDetailPage';
import { DonorPanel } from './pages/DonorPanel';
import { OrgPanel } from './pages/OrgPanel';
import { AdminPanel } from './pages/AdminPanel';
import type { Rol } from './types';

const PANEL_BY_ROLE: Record<Rol, string> = {
  DONANTE: '/panel/donante',
  ORGANIZACION: '/panel/organizacion',
  ADMIN: '/panel/admin',
};

function AccessDenied({ required }: { required: Rol }) {
  const { session } = useStore();
  const label = required === 'DONANTE' ? 'donante' : required === 'ORGANIZACION' ? 'organización' : 'administración';
  return (
    <main className="page">
      <div className="empty-state">
        <span className="empty-mark"><ShieldAlert size={22} /></span>
        <h2>Este panel es para cuentas de {label}</h2>
        <p>
          {session
            ? `Ingresaste como ${session.correo}. Puedes volver a tu propio panel o cambiar de cuenta.`
            : 'Inicia sesión con una cuenta del rol correspondiente para continuar.'}
        </p>
        <div className="empty-actions">
          {session && (
            <button className="btn btn--dark" onClick={() => navigate(PANEL_BY_ROLE[session.rol])}>
              Ir a mi panel <ArrowRight size={16} />
            </button>
          )}
          <button className="btn btn--outline" onClick={() => navigate('/ingresar')}>Cambiar de cuenta</button>
        </div>
      </div>
    </main>
  );
}

function PanelGuard({ role, children }: { role: Rol; children: React.ReactNode }) {
  const { session } = useStore();
  if (!session) return <LoginPage />;
  if (session.rol !== role) return <AccessDenied required={role} />;
  return <>{children}</>;
}

function NotFound() {
  return (
    <main className="page">
      <div className="empty-state">
        <span className="eyebrow">404</span>
        <h2>Esta página no existe</h2>
        <p>El enlace puede estar mal escrito o la publicación ya fue retirada.</p>
        <button className="btn btn--dark" onClick={() => navigate('/')}>Volver al inicio <ArrowRight size={16} /></button>
      </div>
    </main>
  );
}

function Shell() {
  const route = useRoute();
  const [pathname, anchor] = route.split('#');

  useEffect(() => {
    if (!anchor) return;
    const id = window.setTimeout(() => {
      document.getElementById(anchor)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
    return () => window.clearTimeout(id);
  }, [anchor, pathname]);

  const render = () => {
    if (pathname === '/' || pathname === '') return <Home />;
    if (pathname === '/como-funciona') return <HowItWorks />;
    if (pathname === '/ingresar') return <LoginPage />;

    const donationMatch = pathname.match(/^\/donacion\/(\d+)$/);
    if (donationMatch) return <DonationDetailPage id={Number(donationMatch[1])} />;

    if (pathname === '/panel/donante') return <PanelGuard role="DONANTE"><DonorPanel /></PanelGuard>;
    if (pathname === '/panel/organizacion') return <PanelGuard role="ORGANIZACION"><OrgPanel /></PanelGuard>;
    if (pathname === '/panel/admin') return <PanelGuard role="ADMIN"><AdminPanel /></PanelGuard>;

    return <NotFound />;
  };

  return (
    <>
      <Navbar path={pathname} />
      {render()}
      <Footer />
    </>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <ToastProvider>
        <Shell />
      </ToastProvider>
    </StoreProvider>
  );
}
