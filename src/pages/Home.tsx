import { useMemo, useState } from 'react';
import {
  ArrowRight, ArrowUpRight, CheckCircle2, HandHeart, Leaf, MapPin,
  PackageSearch, Search, SlidersHorizontal, Snowflake, Sprout, Truck,
} from 'lucide-react';
import { useStore } from '../lib/store';
import { getMarketplace, getMetricasAdmin } from '../lib/selectors';
import { DonationCard } from '../components/DonationCard';
import { SafeImage } from '../components/SafeImage';
import { HERO_IMAGE, HANDS_IMAGE, VOLUNTEER_IMAGE, fmtNumber, fmtQty } from '../lib/format';
import { navigate } from '../lib/router';

const PASOS = [
  {
    icon: PackageSearch,
    title: 'Publica el excedente',
    body: 'Restaurantes, mercados y bodegas registran los alimentos que no van a vender, con cantidad, estado y horario de recojo.',
  },
  {
    icon: HandHeart,
    title: 'La organización solicita',
    body: 'Comedores, ollas comunes y albergues verificados piden solo lo que necesitan para su población del día.',
  },
  {
    icon: Truck,
    title: 'Se coordina la entrega',
    body: 'El donante acepta, la organización asigna vehículo y encargado, y ambos califican cómo terminó la entrega.',
  },
];

export function Home() {
  const { db } = useStore();
  const metricas = getMetricasAdmin(db);
  const [q, setQ] = useState('');
  const [distritoId, setDistritoId] = useState<number | null>(null);
  const [categoriaId, setCategoriaId] = useState<number | null>(null);
  const [refrigeracion, setRefrigeracion] = useState<'todos' | 'si' | 'no'>('todos');
  const [orden, setOrden] = useState<'recientes' | 'vencen' | 'cantidad'>('recientes');
  const [visible, setVisible] = useState(9);

  const resultados = useMemo(
    () => getMarketplace(db, { q, distritoId, categoriaId, refrigeracion, orden }),
    [db, q, distritoId, categoriaId, refrigeracion, orden],
  );

  const activas = resultados.length;
  const visibles = resultados.slice(0, visible);

  const resetFiltros = () => {
    setQ('');
    setDistritoId(null);
    setCategoriaId(null);
    setRefrigeracion('todos');
    setOrden('recientes');
  };

  return (
    <main>
      {/* ------------------------------------------------------------ hero */}
      <section className="hero">
        <div className="hero-inner">
          <div className="hero-copy">
            <p className="eyebrow eyebrow--rule">Banco de alimentos · Lima, Perú</p>
            <h1 className="hero-title">
              Que la comida
              <br />
              no termine
              <br />
              <em>en la basura.</em>
            </h1>
            <p className="hero-lead">
              Replato conecta los excedentes de negocios de alimentos con comedores
              populares, ollas comunes y albergues. Un pedido, un recojo, una mesa
              que se llena.
            </p>
            <div className="hero-actions">
              <button className="btn btn--dark btn--lg" onClick={() => document.getElementById('donaciones')?.scrollIntoView({ behavior: 'smooth' })}>
                Explorar donaciones <ArrowRight size={17} />
              </button>
              <button className="btn btn--outline btn--lg" onClick={() => navigate('/como-funciona')}>
                Cómo funciona
              </button>
            </div>
            <div className="hero-stats">
              <div>
                <strong>{metricas.donacionesActivas}</strong>
                <span>donaciones activas</span>
              </div>
              <div>
                <strong>{metricas.organizaciones}</strong>
                <span>organizaciones</span>
              </div>
              <div>
                <strong>{db.alimentos.length}</strong>
                <span>alimentos</span>
              </div>
              <div>
                <strong>{db.distritos.length}</strong>
                <span>distritos de Lima</span>
              </div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-photo">
              <SafeImage src={HERO_IMAGE} alt="Voluntarios preparando cajas de alimentos" className="hero-photo-img" label="Alimentos solidarios" />
              <div className="hero-photo-overlay" />
            </div>
            <div className="hero-float hero-float--top">
              <span className="hero-float-icon"><Leaf size={16} /></span>
              <div>
                <span>Disponibles hoy</span>
                <strong>{fmtQty(metricas.kgDisponibles)} kg</strong>
                <small>de alimentos por rescatar</small>
              </div>
            </div>
            <div className="hero-float hero-float--bottom">
              <div className="hero-float-row">
                <span className="pulse-dot" />
                <span>Red activa</span>
              </div>
              <p>
                {metricas.verificadas} organizaciones verificadas ya reciben alimentos
                en {new Set(db.donaciones.map((d) => d.distrito_id)).size} distritos.
              </p>
            </div>
          </div>
        </div>

        <div className="hero-strip" aria-hidden="true">
          <div className="hero-strip-track">
            {['Tubérculos', 'Frutas', 'Lácteos', 'Panadería', 'Carnes', 'Menestras', 'Abarrotes', 'Comidas preparadas', 'Bebidas', 'Tubérculos', 'Frutas', 'Lácteos', 'Panadería', 'Carnes', 'Menestras', 'Abarrotes', 'Comidas preparadas', 'Bebidas'].map((item, i) => (
              <span key={`${item}-${i}`}>{item}<Sprout size={12} /></span>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------ marketplace */}
      <section className="market" id="donaciones">
        <div className="section-head">
          <div>
            <p className="eyebrow">02 — Donaciones abiertas</p>
            <h2 className="section-title">Alimentos que buscan destino</h2>
          </div>
          <div className="section-head-side">
            <span className="market-count"><strong>{activas}</strong> publicaciones con stock disponible</span>
            <span className="market-updated">Actualizado en tiempo real</span>
          </div>
        </div>

        <div className="filters">
          <label className="filter-search">
            <Search size={16} />
            <input
              value={q}
              onChange={(e) => { setQ(e.target.value); setVisible(9); }}
              placeholder="Buscar alimento, donante o distrito…"
              aria-label="Buscar donaciones"
            />
          </label>

          <label className="filter-select">
            <MapPin size={15} />
            <select
              value={distritoId ?? ''}
              onChange={(e) => { setDistritoId(e.target.value ? Number(e.target.value) : null); setVisible(9); }}
              aria-label="Filtrar por distrito"
            >
              <option value="">Todos los distritos</option>
              {db.distritos.map((d) => (
                <option key={d.id} value={d.id}>{d.nombre}</option>
              ))}
            </select>
          </label>

          <label className="filter-select">
            <SlidersHorizontal size={15} />
            <select
              value={categoriaId ?? ''}
              onChange={(e) => { setCategoriaId(e.target.value ? Number(e.target.value) : null); setVisible(9); }}
              aria-label="Filtrar por categoría"
            >
              <option value="">Todas las categorías</option>
              {db.tipoAlimento.map((c) => (
                <option key={c.id} value={c.id}>{c.nombre}</option>
              ))}
            </select>
          </label>

          <div className="segmented" role="group" aria-label="Refrigeración">
            <button className={refrigeracion === 'todos' ? 'is-active' : ''} onClick={() => { setRefrigeracion('todos'); setVisible(9); }}>Todo</button>
            <button className={refrigeracion === 'si' ? 'is-active' : ''} onClick={() => { setRefrigeracion('si'); setVisible(9); }}><Snowflake size={13} /> Frío</button>
            <button className={refrigeracion === 'no' ? 'is-active' : ''} onClick={() => { setRefrigeracion('no'); setVisible(9); }}>Ambiente</button>
          </div>

          <select
            className="filter-sort"
            value={orden}
            onChange={(e) => setOrden(e.target.value as typeof orden)}
            aria-label="Ordenar donaciones"
          >
            <option value="recientes">Más recientes</option>
            <option value="vencen">Por vencer primero</option>
            <option value="cantidad">Mayor cantidad</option>
          </select>
        </div>

        {resultados.length === 0 ? (
          <div className="empty-state">
            <div className="empty-mark"><Search size={22} /></div>
            <h3>No encontramos donaciones con esos filtros</h3>
            <p>Prueba con otro distrito, categoría o limpia la búsqueda para ver todo lo disponible.</p>
            <button className="btn btn--outline" onClick={resetFiltros}>Limpiar filtros</button>
          </div>
        ) : (
          <>
            <div className="donation-grid">
              {visibles.map((view, i) => (
                <DonationCard key={view.donacion.id} view={view} index={i} />
              ))}
            </div>
            {visible < resultados.length && (
              <div className="market-more">
                <button className="btn btn--outline" onClick={() => setVisible((v) => v + 6)}>
                  Ver más donaciones ({resultados.length - visible}) <ArrowRight size={16} />
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {/* ---------------------------------------------------------- impacto */}
      <section className="impact">
        <div className="impact-inner">
          <div className="impact-head">
            <p className="eyebrow eyebrow--light">03 — El impacto de la red</p>
            <h2>Números que representan <em>comida servida</em>, no formularios.</h2>
          </div>
          <div className="impact-grid">
            <div className="impact-stat">
              <strong>{fmtNumber(metricas.totalKgHistoricos)}<span>kg</span></strong>
              <p>de alimentos registrados en el sistema</p>
            </div>
            <div className="impact-stat">
              <strong>{metricas.entregasCompletadas}<span>entregas</span></strong>
              <p>completadas y firmadas por las organizaciones</p>
            </div>
            <div className="impact-stat">
              <strong>{metricas.promedioCalificacion.toFixed(1)}<span>/5</span></strong>
              <p>calificación promedio entre donantes y organizaciones</p>
            </div>
            <div className="impact-stat">
              <strong>{metricas.verificadas}<span>org.</span></strong>
              <p>organizaciones sociales verificadas en Lima</p>
            </div>
          </div>
          <div className="impact-foot">
            <CheckCircle2 size={16} />
            <span>Datos de demostración construidos sobre el modelo relacional de Replato.</span>
          </div>
        </div>
      </section>

      {/* ----------------------------------------------------------- pasos */}
      <section className="steps">
        <div className="section-head">
          <div>
            <p className="eyebrow">04 — Cómo funciona</p>
            <h2 className="section-title">Tres pasos entre el excedente y la olla</h2>
          </div>
          <button className="link-arrow" onClick={() => navigate('/como-funciona')}>
            Ver el proceso completo <ArrowUpRight size={15} />
          </button>
        </div>

        <div className="steps-grid">
          {PASOS.map((paso, i) => (
            <article className="step-card" key={paso.title}>
              <span className="step-number">0{i + 1}</span>
              <span className="step-icon"><paso.icon size={20} /></span>
              <h3>{paso.title}</h3>
              <p>{paso.body}</p>
            </article>
          ))}
        </div>
      </section>

      {/* ------------------------------------------------------------- cta */}
      <section className="cta-band">
        <div className="cta-photo">
          <SafeImage src={HANDS_IMAGE} alt="Canasta con frutas y verduras frescas" className="cta-photo-img" label="Alimentos frescos" />
        </div>
        <div className="cta-copy">
          <p className="eyebrow">Para comedores y ollas comunes</p>
          <h2>Tu organización no debería comprar lo que otros están botando.</h2>
          <p>
            Verifica tu organización, revisa el stock disponible cerca de tu local y
            solicita alimentos en minutos. El donante coordina el recojo contigo.
          </p>
          <div className="cta-actions">
            <button className="btn btn--dark btn--lg" onClick={() => navigate('/ingresar')}>
              Ingresar como organización <ArrowRight size={17} />
            </button>
            <button className="btn btn--ghost btn--lg" onClick={() => navigate('/como-funciona')}>
              Conocer requisitos
            </button>
          </div>
          <div className="cta-mini">
            <SafeImage src={VOLUNTEER_IMAGE} alt="Voluntaria clasificando alimentos" className="cta-mini-img" label="Voluntariado" />
            <p><strong>38 organizaciones</strong> ya forman parte de la red Replato en Lima.</p>
          </div>
        </div>
      </section>
    </main>
  );
}
