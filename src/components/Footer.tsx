import { ArrowUpRight, RotateCcw } from 'lucide-react';
import { navigate } from '../lib/router';
import { useStore } from '../lib/store';
import { Logo } from './Logo';

export function Footer() {
  const { resetDemo } = useStore();
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <Logo />
          <p>
            Alimentos que no se pierden, mesas que sí se llenan. Conectamos excedentes
            de negocios con organizaciones sociales de Lima.
          </p>
          <span className="footer-place">Lima, Perú · 2026</span>
        </div>

        <div className="footer-col">
          <h4>Plataforma</h4>
          <button onClick={() => navigate('/')}>Explorar donaciones</button>
          <button onClick={() => navigate('/como-funciona')}>Cómo funciona</button>
          <button onClick={() => navigate('/ingresar')}>Ingresar</button>
        </div>

        <div className="footer-col">
          <h4>Para actores</h4>
          <button onClick={() => navigate('/ingresar')}>Donantes</button>
          <button onClick={() => navigate('/ingresar')}>Organizaciones sociales</button>
          <button onClick={() => navigate('/panel/admin')}>Administración</button>
        </div>

        <div className="footer-col">
          <h4>Datos</h4>
          <span className="footer-note">Modelo relacional Replato · Oracle</span>
          <span className="footer-note">80 usuarios · 38 organizaciones · 60 donaciones</span>
          <button className="footer-reset" onClick={resetDemo}>
            <RotateCcw size={13} /> Restaurar datos de demostración
          </button>
        </div>
      </div>

      <div className="footer-bottom">
        <span>Prototipo funcional construido sobre el esquema y llenado de Replato.</span>
        <a
          href="https://github.com"
          target="_blank"
          rel="noreferrer"
          onClick={(e) => e.preventDefault()}
        >
          Hecho para reducir el desperdicio alimentario <ArrowUpRight size={13} />
        </a>
      </div>
    </footer>
  );
}
