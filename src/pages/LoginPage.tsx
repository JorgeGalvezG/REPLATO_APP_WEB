import { useMemo, useState } from 'react';
import { ArrowRight, BadgeCheck, Building2, LockKeyhole, Search, ShieldCheck, ShoppingBasket } from 'lucide-react';
import { useStore } from '../lib/store';
import { useToast } from '../components/Toast';
import { SafeImage } from '../components/SafeImage';
import { HERO_IMAGE, initials } from '../lib/format';
import { navigate } from '../lib/router';
import type { Rol } from '../types';

const ROLES: { key: Rol; label: string; icon: typeof Building2; hint: string }[] = [
  { key: 'ORGANIZACION', label: 'Organización', icon: Building2, hint: 'Comedores, ollas comunes, albergues' },
  { key: 'DONANTE', label: 'Donante', icon: ShoppingBasket, hint: 'Restaurantes, mercados, bodegas' },
  { key: 'ADMIN', label: 'Administración', icon: ShieldCheck, hint: 'Equipo Replato' },
];

export function LoginPage() {
  const { db, session, login } = useStore();
  const toast = useToast();
  const [rol, setRol] = useState<Rol>('ORGANIZACION');
  const [q, setQ] = useState('');

  const cuentas = useMemo(() => {
    const term = q.trim().toLowerCase();
    return db.usuarios
      .filter((u) => u.rol === rol)
      .map((u) => {
        const org = db.organizaciones.find((o) => o.usuario_id === u.id);
        const donante = db.donantes.find((d) => d.usuario_id === u.id);
        return {
          usuario: u,
          nombre: org?.nombre ?? donante?.nombre ?? (u.rol === 'ADMIN' ? 'Equipo de administración' : u.correo),
          detalle: org
            ? `${org.estado === 'VERIFICADA' ? 'Verificada' : org.estado} · ${org.ruc}`
            : donante
              ? `${donante.nro_documento} · ${db.distritos.find((d) => d.id === donante.distrito_id)?.nombre}`
              : 'Acceso total al sistema',
        };
      })
      .filter((c) => !term || `${c.nombre} ${c.usuario.correo}`.toLowerCase().includes(term));
  }, [db, rol, q]);

  const entrar = (id: number, nombre: string) => {
    login(id);
    if (rol === 'ORGANIZACION') navigate('/panel/organizacion');
    else if (rol === 'DONANTE') navigate('/panel/donante');
    else navigate('/panel/admin');
    toast(`Bienvenido, ${nombre}.`);
  };

  if (session) {
    const panel = session.rol === 'DONANTE' ? '/panel/donante' : session.rol === 'ORGANIZACION' ? '/panel/organizacion' : '/panel/admin';
    return (
      <main className="page login-page">
        <div className="empty-state">
          <span className="empty-mark"><BadgeCheck size={22} /></span>
          <h2>Ya tienes una sesión activa</h2>
          <p>Estás dentro como {session.correo}. Puedes ir a tu panel o cerrar sesión desde la barra superior.</p>
          <button className="btn btn--dark" onClick={() => navigate(panel)}>Ir a mi panel <ArrowRight size={16} /></button>
        </div>
      </main>
    );
  }

  return (
    <main className="login-page">
      <div className="login-media">
        <SafeImage src={HERO_IMAGE} alt="Voluntarios organizando alimentos" className="login-media-img" label="Replato" />
        <div className="login-media-overlay" />
        <div className="login-media-content">
          <p className="eyebrow eyebrow--light">Acceso a la red</p>
          <blockquote>
            “Cada semana rescatamos entre 300 y 500 kilos que antes terminaban en el
            contenedor del mercado.”
          </blockquote>
          <cite>Comedor Popular Virgen del Carmen · Lima</cite>
          <div className="login-media-stats">
            <div><strong>38</strong><span>organizaciones</span></div>
            <div><strong>37</strong><span>donantes</span></div>
            <div><strong>32</strong><span>distritos</span></div>
          </div>
        </div>
      </div>

      <div className="login-panel">
        <div className="login-panel-inner">
          <p className="eyebrow">Ingresar a Replato</p>
          <h1 className="login-title">Elige cómo participas</h1>
          <p className="login-lead">
            Este prototipo usa las cuentas del llenado de la base de datos. Selecciona
            una cuenta para entrar; no necesitas contraseña.
          </p>

          <div className="role-tabs">
            {ROLES.map((item) => (
              <button
                key={item.key}
                className={rol === item.key ? 'role-tab is-active' : 'role-tab'}
                onClick={() => { setRol(item.key); setQ(''); }}
              >
                <item.icon size={17} />
                <span>
                  <strong>{item.label}</strong>
                  <small>{item.hint}</small>
                </span>
              </button>
            ))}
          </div>

          <label className="filter-search login-search">
            <Search size={16} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar cuenta por nombre o correo…" />
          </label>

          <div className="account-list">
            {cuentas.map((cuenta) => (
              <button key={cuenta.usuario.id} className="account-row" onClick={() => entrar(cuenta.usuario.id, cuenta.nombre)}>
                <span className={`avatar avatar--${cuenta.usuario.rol.toLowerCase()}`}>
                  {initials(cuenta.nombre)}
                </span>
                <span className="account-meta">
                  <strong>{cuenta.nombre}</strong>
                  <small>{cuenta.usuario.correo}</small>
                  <em>{cuenta.detalle}</em>
                </span>
                <span className={`pill ${cuenta.usuario.estado === 'ACTIVO' ? 'pill--green' : 'pill--red'}`}>
                  {cuenta.usuario.estado}
                </span>
                <ArrowRight size={16} className="account-arrow" />
              </button>
            ))}
            {cuentas.length === 0 && (
              <p className="account-empty">No encontramos una cuenta con ese criterio.</p>
            )}
          </div>

          <div className="login-note">
            <LockKeyhole size={15} />
            <span>
              En una integración real, aquí iría autenticación con hash bcrypt y sesión
              del usuario. La demo trabaja con el rol del registro elegido.
            </span>
          </div>
        </div>
      </div>
    </main>
  );
}
