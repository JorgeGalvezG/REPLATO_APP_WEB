import { useEffect, useState } from 'react';
import { LayoutDashboard, LogIn, LogOut, Menu, X } from 'lucide-react';
import { Logo } from './Logo';
import { useStore } from '../lib/store';
import { navigate } from '../lib/router';
import { initials } from '../lib/format';

const PANEL_BY_ROLE: Record<string, string> = {
  ADMIN: '/panel/admin',
  DONANTE: '/panel/donante',
  ORGANIZACION: '/panel/organizacion',
};

export function Navbar({ path }: { path: string }) {
  const { session, logout } = useStore();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setOpen(false), [path]);

  const go = (to: string) => {
    setOpen(false);
    navigate(to);
  };

  const isHome = path === '/';

  return (
    <header className={`nav ${scrolled || !isHome ? 'nav--solid' : ''}`}>
      <div className="nav-inner">
        <Logo />

        <nav className={`nav-links ${open ? 'is-open' : ''}`} aria-label="Navegación principal">
          <button className={path === '/' ? 'nav-link is-active' : 'nav-link'} onClick={() => go('/')}>
            Explorar donaciones
          </button>
          <button className={path === '/como-funciona' ? 'nav-link is-active' : 'nav-link'} onClick={() => go('/como-funciona')}>
            Cómo funciona
          </button>
          <button className="nav-link" onClick={() => go('/como-funciona#organizaciones')}>
            Para organizaciones
          </button>

          <div className="nav-mobile-actions">
            {session ? (
              <>
                <button className="btn btn--dark btn--block" onClick={() => go(PANEL_BY_ROLE[session.rol])}>
                  <LayoutDashboard size={16} /> Ir a mi panel
                </button>
                <button className="btn btn--ghost btn--block" onClick={() => { logout(); go('/'); }}>
                  <LogOut size={16} /> Cerrar sesión
                </button>
              </>
            ) : (
              <button className="btn btn--dark btn--block" onClick={() => go('/ingresar')}>
                <LogIn size={16} /> Ingresar
              </button>
            )}
          </div>
        </nav>

        <div className="nav-actions">
          {session ? (
            <>
              <button className="nav-user" onClick={() => go(PANEL_BY_ROLE[session.rol])} title="Ir a mi panel">
                <span className={`avatar avatar--${session.rol.toLowerCase()}`}>{initials(session.correo.split('@')[0].replace(/[._]/g, ' '))}</span>
                <span className="nav-user-meta">
                  <strong>{session.rol === 'ADMIN' ? 'Administración' : session.rol === 'DONANTE' ? 'Donante' : 'Organización'}</strong>
                  <small>{session.correo}</small>
                </span>
              </button>
              <button className="icon-button icon-button--nav" onClick={() => { logout(); navigate('/'); }} aria-label="Cerrar sesión" title="Cerrar sesión">
                <LogOut size={17} />
              </button>
            </>
          ) : (
            <button className="btn btn--dark btn--sm" onClick={() => go('/ingresar')}>
              <LogIn size={15} /> Ingresar
            </button>
          )}
          <button className="nav-burger" onClick={() => setOpen((v) => !v)} aria-label={open ? 'Cerrar menú' : 'Abrir menú'}>
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
    </header>
  );
}
