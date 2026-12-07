import { useMemo, useState } from 'react';
import {
  ArrowLeft, ArrowRight, CalendarClock, CheckCircle2, Clock3, MapPin,
  Phone, Snowflake, Store, Truck, UserRound,
} from 'lucide-react';
import { useStore } from '../lib/store';
import {
  getCategoriaNombre, getDonacionVista, getMarketplace, getTipoDonante, getUsuario,
} from '../lib/selectors';
import { SafeImage } from '../components/SafeImage';
import { StatusBadge } from '../components/StatusBadge';
import { RequestDialog } from '../components/RequestDialog';
import { DonationCard } from '../components/DonationCard';
import {
  categoryImage, CONSERVACION_LABEL, fmtDate, fmtLong, fmtQty, fmtRelative, initials,
} from '../lib/format';
import { navigate } from '../lib/router';

export function DonationDetailPage({ id }: { id: number }) {
  const { db, session } = useStore();
  const view = getDonacionVista(db, id);
  const [requestOpen, setRequestOpen] = useState(false);

  const cercanas = useMemo(() => {
    if (!view) return [];
    return getMarketplace(db, { distritoId: view.donacion.distrito_id })
      .filter((v) => v.donacion.id !== id)
      .slice(0, 3);
  }, [db, id, view]);

  if (!view) {
    return (
      <main className="page">
        <div className="empty-state">
          <h2>Esta donación ya no está disponible</h2>
          <p>Puede que el donante la haya retirado o entregado por completo.</p>
          <button className="btn btn--dark" onClick={() => navigate('/')}>Volver al marketplace</button>
        </div>
      </main>
    );
  }

  const { donacion, donante, items } = view;
  const usuarioDonante = donante ? getUsuario(db, donante.usuario_id) : undefined;
  const esMiDonacion = Boolean(
    session && usuarioDonante && session.id === usuarioDonante.id,
  );
  const mapsUrl = donacion.latitud && donacion.longitud
    ? `https://www.google.com/maps/search/?api=1&query=${donacion.latitud},${donacion.longitud}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${donacion.direccion_recojo}, ${view.distrito}, Lima`)}`;

  return (
    <main className="page detail-page">
      <button className="back-link" onClick={() => navigate('/')}>
        <ArrowLeft size={15} /> Volver a las donaciones
      </button>

      <div className="detail-head">
        <div>
          <div className="detail-badges">
            <StatusBadge label={donacion.estado === 'RESERVADA' ? 'Parcialmente reservada' : 'Disponible'} tone={donacion.estado === 'RESERVADA' ? 'amber' : 'green'} />
            {view.refrigerado && <span className="pill pill--blue"><Snowflake size={12} /> Cadena de frío</span>}
            {view.porVencer && (
              <span className="pill pill--amber">
                {view.diasParaVencer !== null && view.diasParaVencer <= 0
                  ? 'Vence hoy'
                  : `Vence en ${view.diasParaVencer} ${view.diasParaVencer === 1 ? 'día' : 'días'}`}
              </span>
            )}
          </div>
          <h1 className="detail-title">
            {items.map((i) => i.alimento?.nombre).filter(Boolean).slice(0, 3).join(' · ')}
          </h1>
          <p className="detail-sub">
            Publicada {fmtRelative(donacion.fecha_publicacion)} por <strong>{donante?.nombre}</strong> en {view.distrito}.
          </p>
        </div>
        <div className="detail-price">
          <span>Stock disponible</span>
          <strong>{fmtQty(view.totalDisponible)}</strong>
          <small>unidades en {items.length} tipo{items.length === 1 ? '' : 's'} de alimento</small>
        </div>
      </div>

      <div className="detail-grid">
        <div className="detail-main">
          <div className="detail-hero">
            <SafeImage
              src={categoryImage(view.imagenCategoria, donacion.id)}
              alt={items[0]?.alimento?.nombre ?? 'Alimentos'}
              className="detail-hero-img"
              label={view.categorias[0]}
            />
            <div className="detail-hero-caption">
              <span>{view.categorias.join(' · ')}</span>
              <span>{items.length} línea{items.length === 1 ? '' : 's'} de detalle</span>
            </div>
          </div>

          <section className="detail-section">
            <h2>Lo que se está donando</h2>
            <div className="table-wrap">
              <table className="data-table data-table--detail">
                <thead>
                  <tr>
                    <th>Alimento</th>
                    <th>Conservación</th>
                    <th>Vence</th>
                    <th className="ta-right">Disponible</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.detalle.id}>
                      <td>
                        <div className="cell-strong">{item.alimento?.nombre}</div>
                        <div className="cell-sub">{getCategoriaNombre(db, item.detalle.alimento_id)}</div>
                      </td>
                      <td>
                        <span className={`pill ${item.detalle.tipo_conservacion === 'POR_CADUCAR' ? 'pill--amber' : 'pill--neutral'}`}>
                          {CONSERVACION_LABEL[item.detalle.tipo_conservacion]}
                        </span>
                      </td>
                      <td>{item.detalle.fecha_vencimiento ? fmtDate(item.detalle.fecha_vencimiento) : '—'}</td>
                      <td className="ta-right">
                        <strong>{fmtQty(item.disponible)}</strong> <span className="cell-sub">{item.unidad}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {donacion.detalle && <p className="detail-note">“{donacion.detalle}”</p>}
          </section>

          <section className="detail-section">
            <h2>Dónde y cuándo recoger</h2>
            <div className="pickup-grid">
              <div className="pickup-info">
                <div className="pickup-row">
                  <span className="pickup-icon"><MapPin size={17} /></span>
                  <div>
                    <strong>{donacion.direccion_recojo}</strong>
                    <p>{view.distrito}, Lima{donante?.referencia_ubicacion ? ` · ${donante.referencia_ubicacion}` : ''}</p>
                  </div>
                </div>
                <div className="pickup-row">
                  <span className="pickup-icon"><Clock3 size={17} /></span>
                  <div>
                    <strong>{donante?.horario_atencion ?? 'Horario por coordinar'}</strong>
                    <p>Horario de atención del donante</p>
                  </div>
                </div>
                <div className="pickup-row">
                  <span className="pickup-icon"><CalendarClock size={17} /></span>
                  <div>
                    <strong>{items[0]?.detalle.hora_limite_recojo ? fmtLong(items[0].detalle.hora_limite_recojo) : 'Coordinar con el donante'}</strong>
                    <p>Hora límite sugerida para el recojo</p>
                  </div>
                </div>
                <a className="btn btn--outline btn--sm" href={mapsUrl} target="_blank" rel="noreferrer">
                  <MapPin size={14} /> Abrir ubicación en Maps
                </a>
              </div>

              <div className="pickup-map" aria-label="Ubicación referencial">
                <div className="pickup-map-grid" />
                <span className="pickup-map-pin"><MapPin size={20} /></span>
                <div className="pickup-map-label">
                  <span>{view.distrito}</span>
                  <strong>{donacion.latitud && donacion.longitud ? `${donacion.latitud}, ${donacion.longitud}` : 'Coordenadas por confirmar'}</strong>
                </div>
              </div>
            </div>
          </section>

          <section className="detail-section">
            <h2>Sobre el donante</h2>
            <div className="donor-card">
              <span className="avatar avatar--lg avatar--donante">{initials(donante?.nombre ?? 'Donante')}</span>
              <div className="donor-main">
                <strong>{donante?.nombre}</strong>
                <span>{donante ? getTipoDonante(db, donante.tipo_donante_id) : 'Donante'} · {donante?.nro_documento}</span>
                <div className="donor-meta">
                  <span><MapPin size={13} /> {view.distrito}</span>
                  {donante?.telefono && <span><Phone size={13} /> {donante.telefono}</span>}
                  <span><Store size={13} /> {donante?.horario_atencion}</span>
                </div>
              </div>
              <div className="donor-rating">
                <span className="donor-rating-score">
                  {(db.calificaciones.filter((c) => c.evaluado_id === usuarioDonante?.id).reduce((a, c) => a + c.puntaje, 0) /
                    Math.max(1, db.calificaciones.filter((c) => c.evaluado_id === usuarioDonante?.id).length)).toFixed(1)}
                </span>
                <span className="donor-rating-label">calificación</span>
              </div>
            </div>
          </section>
        </div>

        <aside className="detail-aside">
          <div className="request-card">
            <p className="eyebrow">Solicitud de alimentos</p>
            <h3>{fmtQty(view.totalDisponible)} unidades disponibles</h3>
            <p>
              {view.solicitudesVigentes > 0
                ? `Ya hay ${view.solicitudesVigentes} solicitud${view.solicitudesVigentes === 1 ? '' : 'es'} en revisión. Puedes pedir el stock restante.`
                : 'Esta publicación aún no tiene solicitudes. Sé la primera organización en pedir.'}
            </p>

            <ul className="request-card-list">
              <li><CheckCircle2 size={15} /> Elige cantidades por alimento</li>
              <li><CheckCircle2 size={15} /> El donante confirma tu solicitud</li>
              <li><CheckCircle2 size={15} /> Coordinas el recojo con tu flota</li>
            </ul>

            {esMiDonacion ? (
              <button className="btn btn--dark btn--block" onClick={() => navigate('/panel/donante')}>
                Gestionar en mi panel <ArrowRight size={16} />
              </button>
            ) : (
              <button className="btn btn--dark btn--block" onClick={() => setRequestOpen(true)}>
                Solicitar esta donación <ArrowRight size={16} />
              </button>
            )}

            <div className="request-card-foot">
              <UserRound size={15} />
              <span>Solo organizaciones verificadas pueden solicitar.</span>
            </div>
          </div>

          <div className="request-card request-card--plain">
            <h3>Resumen del lote</h3>
            <dl className="summary-list">
              <div><dt>Tipo de donación</dt><dd>{view.porVencer ? 'Excedente próximo a vencer' : 'Excedente preparado'}</dd></div>
              <div><dt>Categorías</dt><dd>{view.categorias.join(', ')}</dd></div>
              <div><dt>Peso estimado</dt><dd>{view.totalKg > 0 ? `${fmtQty(view.totalKg)} kg` : 'No registrado'}</dd></div>
              <div><dt>Solicitudes</dt><dd>{view.solicitudesVigentes} vigentes</dd></div>
              <div><dt>Publicación</dt><dd>{fmtDate(donacion.fecha_publicacion)}</dd></div>
            </dl>
          </div>

          <div className="request-card request-card--hint">
            <span className="pickup-icon"><Truck size={17} /></span>
            <div>
              <strong>¿Tienes vehículo propio?</strong>
              <p>Registra tu flota en el panel de organización para programar la entrega sin salir de Replato.</p>
            </div>
          </div>
        </aside>
      </div>

      {cercanas.length > 0 && (
        <section className="detail-related">
          <div className="section-head">
            <div>
              <p className="eyebrow">Cerca de ti</p>
              <h2 className="section-title">Otras donaciones en {view.distrito}</h2>
            </div>
            <button className="link-arrow" onClick={() => navigate('/')}>Ver todas <ArrowRight size={15} /></button>
          </div>
          <div className="donation-grid">
            {cercanas.map((v, i) => <DonationCard key={v.donacion.id} view={v} index={i} />)}
          </div>
        </section>
      )}

      <RequestDialog open={requestOpen} onClose={() => setRequestOpen(false)} view={view} />
    </main>
  );
}
