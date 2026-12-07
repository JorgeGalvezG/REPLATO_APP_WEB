import { useMemo, useState } from 'react';
import {
  ArrowRight, CalendarDays, Check, CircleCheck, Clock, Eye, Inbox, Leaf, MapPin,
  Package, Plus, Scale, Star, Trash2, TriangleAlert, X,
} from 'lucide-react';
import { PanelShell, StatCard } from '../components/PanelShell';
import { StatusBadge } from '../components/StatusBadge';
import { SafeImage } from '../components/SafeImage';
import { useToast } from '../components/Toast';
import { useStore } from '../lib/store';
import {
  getCategoriaNombre, getDonanteDeUsuario, getDonacionesDeDonante, getSolicitudesDeDonante,
} from '../lib/selectors';
import {
  categoryImage, DONATION_STATUS, fmtDate, fmtQty, fmtRelative, SOLICITUD_STATUS,
} from '../lib/format';
import { navigate } from '../lib/router';
import type { TipoConservacion } from '../types';

type Tab = 'resumen' | 'donaciones' | 'solicitudes' | 'nueva';

interface ItemForm {
  key: number;
  alimento_id: number;
  unidad_id: number;
  tipo_conservacion: TipoConservacion;
  cantidad: number;
  peso_kg: number | null;
  fecha_vencimiento: string;
}

const nuevoItem = (alimentoId: number, unidadId: number): ItemForm => ({
  key: Date.now() + Math.random(),
  alimento_id: alimentoId,
  unidad_id: unidadId,
  tipo_conservacion: 'PREPARADA',
  cantidad: 1,
  peso_kg: null,
  fecha_vencimiento: '',
});

export function DonorPanel() {
  const { db, session, responderSolicitud, createDonation } = useStore();
  const toast = useToast();
  const [tab, setTab] = useState<Tab>('resumen');

  const donante = session ? getDonanteDeUsuario(db, session.id) : undefined;
  const donaciones = donante ? getDonacionesDeDonante(db, donante.id) : [];
  const solicitudes = donante ? getSolicitudesDeDonante(db, donante.id) : [];

  const pendientes = solicitudes.filter((s) => s.solicitud.estado === 'PENDIENTE');
  const activas = donaciones.filter((d) => d.donacion.estado === 'PUBLICADA' || d.donacion.estado === 'RESERVADA');
  const kgDonados = donaciones.reduce(
    (acc, d) => acc + d.items.reduce((a, i) => a + (i.detalle.peso_kg ?? 0), 0),
    0,
  );
  const calificaciones = db.calificaciones.filter((c) => c.evaluado_id === session?.id);
  const promedio = calificaciones.length
    ? calificaciones.reduce((a, c) => a + c.puntaje, 0) / calificaciones.length
    : null;

  if (!donante) {
    return (
      <main className="page">
        <div className="empty-state">
          <h2>No encontramos un perfil de donante</h2>
          <p>La cuenta actual no tiene un registro asociado en la tabla DONANTE.</p>
          <button className="btn btn--dark" onClick={() => navigate('/')}>Volver al inicio</button>
        </div>
      </main>
    );
  }

  const responder = (id: number, estado: 'ACEPTADA' | 'RECHAZADA') => {
    responderSolicitud(id, estado);
    toast(estado === 'ACEPTADA' ? 'Solicitud aceptada. La organización coordinará el recojo.' : 'Solicitud rechazada.');
  };

  return (
    <PanelShell
      accent="donante"
      eyebrow={`Panel de donante · ${donante.nro_documento}`}
      title={donante.nombre}
      subtitle={`${db.tipoDonante.find((t) => t.id === donante.tipo_donante_id)?.nombre ?? 'Donante'} · ${db.distritos.find((d) => d.id === donante.distrito_id)?.nombre ?? 'Lima'}`}
      tabs={[
        { key: 'resumen', label: 'Resumen' },
        { key: 'donaciones', label: 'Mis donaciones', count: donaciones.length },
        { key: 'solicitudes', label: 'Solicitudes recibidas', count: pendientes.length },
        { key: 'nueva', label: 'Nueva donación' },
      ]}
      active={tab}
      onChange={(k) => setTab(k as Tab)}
      actions={
        <button className="btn btn--dark btn--sm" onClick={() => setTab('nueva')}>
          <Plus size={15} /> Publicar donación
        </button>
      }
    >
      {donante.estado !== 'ACTIVO' && (
        <div className="inline-alert inline-alert--warn">
          <TriangleAlert size={18} />
          <div>
            <strong>Tu cuenta está {donante.estado.toLowerCase()}</strong>
            <p>Puedes revisar el historial, pero un administrador debe reactivarla para publicar nuevas donaciones.</p>
          </div>
        </div>
      )}

      {tab === 'resumen' && (
        <>
          <div className="stat-grid">
            <StatCard label="Donaciones publicadas" value={donaciones.length} hint={`${activas.length} con stock vigente`} icon={<Package size={17} />} tone="green" />
            <StatCard label="Alimentos entregados" value={`${fmtQty(kgDonados)} kg`} hint="peso registrado en el sistema" icon={<Scale size={17} />} />
            <StatCard label="Solicitudes por responder" value={pendientes.length} hint="organizaciones esperando tu confirmación" icon={<Inbox size={17} />} tone="amber" />
            <StatCard label="Calificación" value={promedio ? `${promedio.toFixed(1)} / 5` : 'Sin notas'} hint={`${calificaciones.length} evaluaciones recibidas`} icon={<Star size={17} />} tone="terracotta" />
          </div>

          <div className="panel-columns">
            <section className="panel-card">
              <div className="panel-card-head">
                <div>
                  <h2>Últimas donaciones</h2>
                  <p>Lo que acabas de publicar y su estado actual.</p>
                </div>
                <button className="link-arrow" onClick={() => setTab('donaciones')}>Ver todas <ArrowRight size={15} /></button>
              </div>
              <div className="record-list">
                {donaciones.slice(0, 3).map((d) => {
                  const status = DONATION_STATUS[d.donacion.estado];
                  return (
                    <button key={d.donacion.id} className="record-row" onClick={() => navigate(`/donacion/${d.donacion.id}`)}>
                      <SafeImage src={categoryImage(d.imagenCategoria, d.donacion.id)} alt={d.categorias[0]} className="record-thumb" label={d.categorias[0]} />
                      <span className="record-main">
                        <strong>{d.items.map((i) => i.alimento?.nombre).slice(0, 2).join(' · ')}</strong>
                        <small>{fmtQty(d.totalDisponible)} disp. · {d.distrito} · {fmtRelative(d.donacion.fecha_publicacion)}</small>
                      </span>
                      <StatusBadge label={status.label} tone={status.tone} />
                    </button>
                  );
                })}
                {donaciones.length === 0 && <p className="panel-empty">Aún no publicaste donaciones.</p>}
              </div>
            </section>

            <section className="panel-card">
              <div className="panel-card-head">
                <div>
                  <h2>Solicitudes por responder</h2>
                  <p>Organizaciones que quieren parte de tu lote.</p>
                </div>
                <button className="link-arrow" onClick={() => setTab('solicitudes')}>Ver todas <ArrowRight size={15} /></button>
              </div>
              <div className="record-list">
                {pendientes.slice(0, 3).map((s) => (
                  <div key={s.solicitud.id} className="record-row record-row--static">
                    <span className="record-org">{s.organizacion?.nombre}</span>
                    <span className="record-main">
                      <strong>{s.items.map((i) => i.alimento).slice(0, 2).join(' · ')}</strong>
                      <small>{fmtQty(s.totalUnidades)} unidades · {fmtRelative(s.solicitud.fecha_solicitud)}</small>
                    </span>
                    <span className="record-actions">
                      <button className="icon-button icon-button--ok" onClick={() => responder(s.solicitud.id, 'ACEPTADA')} title="Aceptar"><Check size={15} /></button>
                      <button className="icon-button icon-button--no" onClick={() => responder(s.solicitud.id, 'RECHAZADA')} title="Rechazar"><X size={15} /></button>
                    </span>
                  </div>
                ))}
                {pendientes.length === 0 && <p className="panel-empty">No hay solicitudes pendientes. Todo al día.</p>}
              </div>
            </section>
          </div>

          <section className="panel-card panel-card--checklist">
            <div className="panel-card-head">
              <div>
                <h2>Perfil de donante</h2>
                <p>Mientras más completo, más rápido coordinan las organizaciones.</p>
              </div>
            </div>
            <div className="checklist">
              <div className={donante.telefono ? 'is-done' : ''}><CircleCheck size={16} /> Teléfono de contacto</div>
              <div className={donante.horario_atencion ? 'is-done' : ''}><CircleCheck size={16} /> Horario de atención</div>
              <div className={donante.latitud ? 'is-done' : ''}><CircleCheck size={16} /> Ubicación georreferenciada</div>
              <div className={donante.razon_social ? 'is-done' : ''}><CircleCheck size={16} /> Razón social registrada</div>
              <div className={donante.estado === 'ACTIVO' ? 'is-done' : ''}><CircleCheck size={16} /> Cuenta activa</div>
            </div>
          </section>
        </>
      )}

      {tab === 'donaciones' && (
        <section className="panel-card">
          <div className="panel-card-head">
            <div>
              <h2>Mis donaciones</h2>
              <p>{donaciones.length} publicaciones registradas desde tu cuenta.</p>
            </div>
            <button className="btn btn--dark btn--sm" onClick={() => setTab('nueva')}><Plus size={15} /> Nueva donación</button>
          </div>

          <div className="donation-table">
            {donaciones.map((d) => {
              const status = DONATION_STATUS[d.donacion.estado];
              return (
                <div className="donation-row" key={d.donacion.id}>
                  <SafeImage src={categoryImage(d.imagenCategoria, d.donacion.id)} alt={d.categorias[0]} className="donation-row-thumb" label={d.categorias[0]} />
                  <div className="donation-row-main">
                    <div className="donation-row-title">
                      <strong>{d.items.map((i) => i.alimento?.nombre).slice(0, 3).join(' · ')}</strong>
                      <StatusBadge label={status.label} tone={status.tone} />
                    </div>
                    <div className="donation-row-meta">
                      <span><MapPin size={13} /> {d.distrito}</span>
                      <span><Package size={13} /> {fmtQty(d.totalDisponible)} disponibles</span>
                      <span><Inbox size={13} /> {d.solicitudesVigentes} solicitudes</span>
                      <span><Clock size={13} /> {fmtRelative(d.donacion.fecha_publicacion)}</span>
                    </div>
                    <div className="donation-row-items">
                      {d.items.map((i) => (
                        <span key={i.detalle.id} className={`pill ${i.detalle.tipo_conservacion === 'POR_CADUCAR' ? 'pill--amber' : 'pill--neutral'}`}>
                          {i.alimento?.nombre} · {fmtQty(i.disponible)} {i.unidad}
                        </span>
                      ))}
                    </div>
                  </div>
                  <button className="btn btn--outline btn--sm" onClick={() => navigate(`/donacion/${d.donacion.id}`)}>
                    <Eye size={14} /> Ver
                  </button>
                </div>
              );
            })}
            {donaciones.length === 0 && (
              <div className="empty-state empty-state--inline">
                <h3>Todavía no publicaste nada</h3>
                <p>Registra los excedentes del día y deja que las organizaciones los soliciten.</p>
                <button className="btn btn--dark" onClick={() => setTab('nueva')}>Publicar mi primera donación</button>
              </div>
            )}
          </div>
        </section>
      )}

      {tab === 'solicitudes' && (
        <section className="panel-card">
          <div className="panel-card-head">
            <div>
              <h2>Solicitudes recibidas</h2>
              <p>Pedidos de organizaciones sobre tus donaciones publicadas.</p>
            </div>
          </div>

          <div className="request-list">
            {solicitudes.map((s) => {
              const status = SOLICITUD_STATUS[s.solicitud.estado];
              return (
                <article className="request-record" key={s.solicitud.id}>
                  <div className="request-record-head">
                    <div>
                      <strong>{s.organizacion?.nombre}</strong>
                      <span>{s.organizacion ? db.tipoOrganizacion.find((t) => t.id === s.organizacion?.tipo_organizacion_id)?.nombre : 'Organización'} · {fmtDate(s.solicitud.fecha_solicitud)}</span>
                    </div>
                    <StatusBadge label={status.label} tone={status.tone} />
                  </div>
                  <div className="request-record-items">
                    {s.items.map((i) => (
                      <span key={i.detalleSolicitud.id} className="pill pill--neutral">
                        {i.alimento} · {fmtQty(i.detalleSolicitud.cantidad)} {i.unidad}
                      </span>
                    ))}
                  </div>
                  <div className="request-record-foot">
                    <span className="request-record-total">
                      <strong>{fmtQty(s.totalUnidades)}</strong> unidades · {s.totalKg > 0 ? `${fmtQty(s.totalKg)} kg` : 'peso no registrado'}
                    </span>
                    <div className="request-record-actions">
                      {s.solicitud.estado === 'PENDIENTE' && (
                        <>
                          <button className="btn btn--ghost btn--sm" onClick={() => responder(s.solicitud.id, 'RECHAZADA')}>Rechazar</button>
                          <button className="btn btn--dark btn--sm" onClick={() => responder(s.solicitud.id, 'ACEPTADA')}><Check size={14} /> Aceptar</button>
                        </>
                      )}
                      {s.solicitud.estado === 'ACEPTADA' && (
                        <span className="request-record-note">
                          {s.entrega ? `Entrega ${s.entrega.situacion_entrega.toLowerCase()}` : 'Esperando coordinación de recojo'}
                        </span>
                      )}
                      {s.solicitud.estado === 'RECHAZADA' && <span className="request-record-note">Puedes seguir recibiendo otras solicitudes.</span>}
                      {s.solicitud.estado === 'CANCELADA' && <span className="request-record-note">La organización canceló el pedido.</span>}
                    </div>
                  </div>
                </article>
              );
            })}
            {solicitudes.length === 0 && <p className="panel-empty">Aún no recibiste solicitudes.</p>}
          </div>
        </section>
      )}

      {tab === 'nueva' && (
        <NewDonationForm
          donanteDistrito={donante.distrito_id}
          onCancel={() => setTab('resumen')}
          onSubmit={(payload) => {
            const id = createDonation(payload);
            if (id) {
              toast('Donación publicada. Ya está visible para las organizaciones.');
              setTab('donaciones');
            } else {
              toast('No se pudo publicar la donación.', 'error');
            }
          }}
        />
      )}
    </PanelShell>
  );
}

function NewDonationForm({ donanteDistrito, onSubmit, onCancel }: {
  donanteDistrito: number;
  onSubmit: (payload: {
    distrito_id: number;
    direccion_recojo: string;
    detalle: string;
    items: {
      alimento_id: number; unidad_id: number; tipo_conservacion: TipoConservacion;
      cantidad: number; peso_kg: number | null; fecha_vencimiento: string | null; observacion: string | null;
    }[];
  }) => void;
  onCancel: () => void;
}) {
  const { db } = useStore();
  const [distritoId, setDistritoId] = useState(donanteDistrito);
  const [direccion, setDireccion] = useState('');
  const [detalle, setDetalle] = useState('');
  const [items, setItems] = useState<ItemForm[]>([
    nuevoItem(db.alimentos[0]?.id ?? 1, db.unidades[0]?.id ?? 1),
  ]);
  const [error, setError] = useState<string | null>(null);

  const categorias = useMemo(() => {
    const map = new Map<number, string>();
    db.tipoAlimento.forEach((c) => map.set(c.id, c.nombre));
    return map;
  }, [db.tipoAlimento]);

  const actualizar = (key: number, patch: Partial<ItemForm>) => {
    setItems((prev) => prev.map((item) => (item.key === key ? { ...item, ...patch } : item)));
  };

  const enviar = () => {
    if (!direccion.trim()) return setError('Escribe la dirección exacta de recojo.');
    if (!distritoId) return setError('Selecciona el distrito de recojo.');
    if (items.length === 0) return setError('Agrega al menos un alimento.');
    for (const item of items) {
      if (!item.cantidad || item.cantidad <= 0) return setError('Todas las cantidades deben ser mayores a cero.');
      if (item.tipo_conservacion === 'POR_CADUCAR' && !item.fecha_vencimiento) {
        return setError('Los alimentos próximos a vencer necesitan fecha de vencimiento.');
      }
    }
    setError(null);
    onSubmit({
      distrito_id: distritoId,
      direccion_recojo: direccion.trim(),
      detalle: detalle.trim(),
      items: items.map((item) => ({
        alimento_id: item.alimento_id,
        unidad_id: item.unidad_id,
        tipo_conservacion: item.tipo_conservacion,
        cantidad: item.cantidad,
        peso_kg: item.peso_kg && item.peso_kg > 0 ? item.peso_kg : null,
        fecha_vencimiento: item.tipo_conservacion === 'POR_CADUCAR' ? item.fecha_vencimiento : null,
        observacion: null,
      })),
    });
  };

  const ahora = new Date();
  const hoy = `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, '0')}-${String(ahora.getDate()).padStart(2, '0')}`;

  return (
    <div className="new-donation">
      <section className="panel-card">
        <div className="panel-card-head">
          <div>
            <h2>Datos del punto de recojo</h2>
            <p>Las organizaciones usarán esta información para llegar sin contratiempos.</p>
          </div>
          <span className="step-number">01</span>
        </div>
        <div className="form-grid">
          <label className="field">
            <span>Distrito</span>
            <select value={distritoId} onChange={(e) => setDistritoId(Number(e.target.value))}>
              {db.distritos.map((d) => <option key={d.id} value={d.id}>{d.nombre}</option>)}
            </select>
          </label>
          <label className="field field--wide">
            <span>Dirección de recojo</span>
            <input value={direccion} onChange={(e) => setDireccion(e.target.value)} placeholder="Av. Ejemplo 123, referencia…" />
          </label>
          <label className="field field--full">
            <span>Nota para la organización <em>(opcional)</em></span>
            <textarea
              value={detalle}
              onChange={(e) => setDetalle(e.target.value)}
              rows={2}
              placeholder="Ej. Excedente de jornada, empaque en buen estado, coordinar antes de las 6 p. m."
            />
          </label>
        </div>
      </section>

      <section className="panel-card">
        <div className="panel-card-head">
          <div>
            <h2>Alimentos del lote</h2>
            <p>Puedes incluir varios alimentos con distinta conservación y vencimiento.</p>
          </div>
          <span className="step-number">02</span>
        </div>

        <div className="item-form-list">
          {items.map((item, index) => (
            <div className="item-form" key={item.key}>
              <div className="item-form-head">
                <span>Alimento {index + 1}</span>
                {items.length > 1 && (
                  <button className="icon-button icon-button--no" onClick={() => setItems((prev) => prev.filter((i) => i.key !== item.key))} title="Quitar">
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
              <div className="item-form-grid">
                <label className="field field--wide">
                  <span>Alimento</span>
                  <select value={item.alimento_id} onChange={(e) => actualizar(item.key, { alimento_id: Number(e.target.value) })}>
                    {[...categorias.entries()].map(([catId, nombre]) => (
                      <optgroup key={catId} label={nombre}>
                        {db.alimentos.filter((a) => a.categoria_id === catId).map((a) => (
                          <option key={a.id} value={a.id}>{a.nombre}{a.refrigeracion ? ' · frío' : ''}</option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </label>
                <label className="field">
                  <span>Unidad</span>
                  <select value={item.unidad_id} onChange={(e) => actualizar(item.key, { unidad_id: Number(e.target.value) })}>
                    {db.unidades.map((u) => <option key={u.id} value={u.id}>{u.codigo} · {u.nombre}</option>)}
                  </select>
                </label>
                <label className="field">
                  <span>Cantidad</span>
                  <input type="number" min={0.5} step={0.5} value={item.cantidad} onChange={(e) => actualizar(item.key, { cantidad: Number(e.target.value) })} />
                </label>
                <label className="field">
                  <span>Peso (kg) <em>opcional</em></span>
                  <input type="number" min={0} step={0.1} value={item.peso_kg ?? ''} onChange={(e) => actualizar(item.key, { peso_kg: e.target.value ? Number(e.target.value) : null })} placeholder="0.0" />
                </label>
                <label className="field">
                  <span>Conservación</span>
                  <select value={item.tipo_conservacion} onChange={(e) => actualizar(item.key, { tipo_conservacion: e.target.value as TipoConservacion })}>
                    <option value="PREPARADA">Preparada</option>
                    <option value="POR_CADUCAR">Próxima a vencer</option>
                  </select>
                </label>
                <label className="field">
                  <span>Vence <em>{item.tipo_conservacion === 'POR_CADUCAR' ? 'obligatorio' : 'opcional'}</em></span>
                  <input
                    type="date"
                    min={hoy}
                    value={item.fecha_vencimiento}
                    onChange={(e) => actualizar(item.key, { fecha_vencimiento: e.target.value })}
                    disabled={item.tipo_conservacion !== 'POR_CADUCAR'}
                  />
                </label>
              </div>
              <p className="item-form-hint">
                <Leaf size={12} /> {getCategoriaNombre(db, item.alimento_id)} · {db.alimentos.find((a) => a.id === item.alimento_id)?.nombre}
              </p>
            </div>
          ))}
        </div>

        <button
          className="btn btn--outline btn--sm"
          onClick={() => setItems((prev) => [...prev, nuevoItem(db.alimentos[0]?.id ?? 1, db.unidades[0]?.id ?? 1)])}
        >
          <Plus size={14} /> Agregar otro alimento
        </button>
      </section>

      {error && (
        <div className="inline-alert inline-alert--warn">
          <TriangleAlert size={18} />
          <div><strong>Revisa el formulario</strong><p>{error}</p></div>
        </div>
      )}

      <div className="form-actions">
        <div className="form-note"><CalendarDays size={15} /> La donación se publica de inmediato y podrá ser solicitada por organizaciones verificadas.</div>
        <div className="form-actions-buttons">
          <button className="btn btn--ghost" onClick={onCancel}>Cancelar</button>
          <button className="btn btn--dark" onClick={enviar}><Check size={16} /> Publicar donación</button>
        </div>
      </div>
    </div>
  );
}
