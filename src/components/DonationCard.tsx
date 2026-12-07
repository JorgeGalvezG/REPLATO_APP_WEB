import { ArrowUpRight, Clock3, MapPin, Package, Snowflake } from 'lucide-react';
import type { DonacionVista } from '../lib/selectors';
import { categoryImage, fmtQty, fmtRelative } from '../lib/format';
import { navigate } from '../lib/router';
import { SafeImage } from './SafeImage';

export function DonationCard({ view, index = 0 }: { view: DonacionVista; index?: number }) {
  const { donacion, donante, items, distrito } = view;
  const titulo = items
    .slice(0, 2)
    .map((i) => i.alimento?.nombre)
    .filter(Boolean)
    .join(' y ');
  const restantes = items.length - 2;
  const imagen = categoryImage(view.imagenCategoria, index + donacion.id);
  const dias = view.diasParaVencer;
  const vencePronto = dias !== null && dias <= 3;

  return (
    <article className="donation-card">
      <button
        className="donation-card-media"
        onClick={() => navigate(`/donacion/${donacion.id}`)}
        aria-label={`Ver donación de ${donante?.nombre ?? 'donante'}`}
      >
        <SafeImage src={imagen} alt={titulo || 'Alimentos donados'} className="donation-card-img" label={view.categorias[0]} />
        <span className="donation-card-tag">{view.categorias[0] ?? 'Alimentos'}</span>
        {vencePronto && (
          <span className="donation-card-urgent">
            {dias !== null && dias <= 0 ? 'Vence hoy' : `Vence en ${dias} ${dias === 1 ? 'día' : 'días'}`}
          </span>
        )}
        {view.refrigerado && (
          <span className="donation-card-cold" title="Requiere refrigeración">
            <Snowflake size={13} /> Frío
          </span>
        )}
      </button>

      <div className="donation-card-body">
        <div className="donation-card-topline">
          <span className="donation-card-donor">{donante?.nombre ?? 'Donante'}</span>
          <span className="donation-card-time">{fmtRelative(donacion.fecha_publicacion)}</span>
        </div>

        <h3 className="donation-card-title">
          <button onClick={() => navigate(`/donacion/${donacion.id}`)}>
            {titulo || 'Donación de alimentos'}
            {restantes > 0 && <span className="donation-card-more"> +{restantes}</span>}
          </button>
        </h3>

        <p className="donation-card-desc">{donacion.detalle}</p>

        <div className="donation-card-meta">
          <span><MapPin size={14} /> {distrito}</span>
          <span><Package size={14} /> {fmtQty(view.totalDisponible)} disp.</span>
          {view.totalKg > 0 && <span><Clock3 size={14} /> {fmtQty(view.totalKg)} kg</span>}
        </div>

        <div className="donation-card-foot">
          <div className="donation-card-status">
            {view.solicitudesVigentes > 0 ? (
              <span className="pill pill--amber">{view.solicitudesVigentes} solicitud{view.solicitudesVigentes === 1 ? '' : 'es'}</span>
            ) : (
              <span className="pill pill--green">Disponible</span>
            )}
            {items.length > 0 && <span className="donation-card-items">{items.length} tipo{items.length === 1 ? '' : 's'} de alimento</span>}
          </div>
          <button className="link-arrow" onClick={() => navigate(`/donacion/${donacion.id}`)}>
            Ver detalle <ArrowUpRight size={15} />
          </button>
        </div>
      </div>
    </article>
  );
}
