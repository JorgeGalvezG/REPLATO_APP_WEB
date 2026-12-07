import { useState } from 'react';
import {
  ArrowRight, BadgeCheck, Building2, CalendarClock, Car, Check, Clock,
  Inbox, MapPin, Navigation, Package, Plus, Scale, Send, ShieldCheck, Star, Truck,
  TriangleAlert, Users,
} from 'lucide-react';
import { PanelShell, StatCard } from '../components/PanelShell';
import { StatusBadge } from '../components/StatusBadge';
import { Dialog } from '../components/Dialog';
import { useToast } from '../components/Toast';
import { useStore } from '../lib/store';
import {
  getEntregasDeOrganizacion, getFlotaDeOrganizacion, getOrganizacionDeUsuario,
  getSolicitudesDeOrganizacion, getTipoOrganizacion, getTipoVehiculo,
} from '../lib/selectors';
import {
  ENTREGA_STATUS, fmtDate, fmtQty, fmtRelative, INCIDENCIA_STATUS,
  ORG_STATUS, SOLICITUD_STATUS,
} from '../lib/format';
import { navigate } from '../lib/router';

type Tab = 'resumen' | 'solicitudes' | 'entregas' | 'flota';

export function OrgPanel() {
  const { db, session, cancelarSolicitud, actualizarEntrega } = useStore();
  const toast = useToast();
  const [tab, setTab] = useState<Tab>('resumen');
  const [programar, setProgramar] = useState<number | null>(null);
  const [incidencia, setIncidencia] = useState<number | null>(null);
  const [calificar, setCalificar] = useState<number | null>(null);

  const org = session ? getOrganizacionDeUsuario(db, session.id) : undefined;
  const solicitudes = org ? getSolicitudesDeOrganizacion(db, org.id) : [];
  const entregas = org ? getEntregasDeOrganizacion(db, org.id) : [];
  const flota = org ? getFlotaDeOrganizacion(db, org.id) : { vehiculos: [], encargados: [] };

  const pendientes = solicitudes.filter((s) => s.solicitud.estado === 'PENDIENTE');
  const aceptadas = solicitudes.filter((s) => s.solicitud.estado === 'ACEPTADA');
  const kgRecibidos = solicitudes
    .filter((s) => s.solicitud.estado === 'ACEPTADA')
    .reduce((acc, s) => acc + s.totalKg, 0);
  const completadas = entregas.filter((e) => e.entrega.situacion_entrega === 'COMPLETADO');
  const incidencias = db.incidencias.filter((i) => entregas.some((e) => e.entrega.id === i.entrega_id) && i.estado !== 'RESUELTA');
  const capacidad = org?.capacidad_diaria_kg ?? 0;
  const usoCapacidad = capacidad > 0 ? Math.min(100, Math.round((kgRecibidos / capacidad) * 100)) : 0;

  if (!org) {
    return (
      <main className="page">
        <div className="empty-state">
          <h2>No encontramos un perfil de organización</h2>
          <p>La cuenta actual no tiene un registro asociado en la tabla ORGANIZACION.</p>
          <button className="btn btn--dark" onClick={() => navigate('/')}>Volver al inicio</button>
        </div>
      </main>
    );
  }

  const status = ORG_STATUS[org.estado];

  return (
    <PanelShell
      accent="organizacion"
      eyebrow={`Panel de organización · RUC ${org.ruc}`}
      title={org.nombre}
      subtitle={`${getTipoOrganizacion(db, org.tipo_organizacion_id)} · ${db.distritos.find((d) => d.id === org.distrito_id)?.nombre ?? 'Lima'} · Capacidad ${fmtQty(capacidad)} kg/día`}
      tabs={[
        { key: 'resumen', label: 'Resumen' },
        { key: 'solicitudes', label: 'Mis solicitudes', count: solicitudes.length },
        { key: 'entregas', label: 'Entregas', count: entregas.length },
        { key: 'flota', label: 'Flota y equipo', count: flota.vehiculos.length + flota.encargados.length },
      ]}
      active={tab}
      onChange={(k) => setTab(k as Tab)}
      actions={
        <button className="btn btn--dark btn--sm" onClick={() => navigate('/')}>
          <Plus size={15} /> Explorar donaciones
        </button>
      }
    >
      {org.estado !== 'VERIFICADA' && (
        <div className={`inline-alert ${org.estado === 'PENDIENTE' ? '' : 'inline-alert--warn'}`}>
          <TriangleAlert size={18} />
          <div>
            <strong>Organización {status.label.toLowerCase()}</strong>
            <p>
              {org.estado === 'PENDIENTE'
                ? 'Tu registro está en revisión. Una vez verificada podrás solicitar alimentos.'
                : 'Un administrador debe volver a verificar tu organización para habilitar las solicitudes.'}
            </p>
          </div>
        </div>
      )}

      {tab === 'resumen' && (
        <>
          <div className="stat-grid">
            <StatCard label="Solicitudes activas" value={aceptadas.length} hint={`${pendientes.length} pendientes de respuesta`} icon={<Inbox size={17} />} tone="green" />
            <StatCard label="Alimentos en camino" value={`${fmtQty(kgRecibidos)} kg`} hint="comprometidos en solicitudes aceptadas" icon={<Scale size={17} />} />
            <StatCard label="Entregas completadas" value={completadas.length} hint={`${entregas.length} entregas registradas`} icon={<Truck size={17} />} tone="terracotta" />
            <StatCard label="Incidencias abiertas" value={incidencias.length} hint="casos por revisar con el donante" icon={<TriangleAlert size={17} />} tone="amber" />
          </div>

          <div className="panel-columns">
            <section className="panel-card">
              <div className="panel-card-head">
                <div>
                  <h2>Solicitudes recientes</h2>
                  <p>Seguimiento de los pedidos que hiciste.</p>
                </div>
                <button className="link-arrow" onClick={() => setTab('solicitudes')}>Ver todas <ArrowRight size={15} /></button>
              </div>
              <div className="record-list">
                {solicitudes.slice(0, 4).map((s) => {
                  const st = SOLICITUD_STATUS[s.solicitud.estado];
                  return (
                    <div className="record-row record-row--static" key={s.solicitud.id}>
                      <span className="record-org">{s.donante?.nombre}</span>
                      <span className="record-main">
                        <strong>{s.items.map((i) => i.alimento).slice(0, 2).join(' · ')}</strong>
                        <small>{fmtQty(s.totalUnidades)} unidades · {fmtRelative(s.solicitud.fecha_solicitud)}</small>
                      </span>
                      <StatusBadge label={st.label} tone={st.tone} />
                    </div>
                  );
                })}
                {solicitudes.length === 0 && <p className="panel-empty">Todavía no solicitaste alimentos.</p>}
              </div>
            </section>

            <section className="panel-card">
              <div className="panel-card-head">
                <div>
                  <h2>Entregas en curso</h2>
                  <p>Recojos programados y unidades en ruta.</p>
                </div>
                <button className="link-arrow" onClick={() => setTab('entregas')}>Ver entregas <ArrowRight size={15} /></button>
              </div>
              <div className="record-list">
                {entregas.filter((e) => e.entrega.situacion_entrega !== 'COMPLETADO').slice(0, 3).map((e) => {
                  const st = ENTREGA_STATUS[e.entrega.situacion_entrega];
                  return (
                    <div className="record-row record-row--static" key={e.entrega.id}>
                      <span className="record-org">{e.vehiculo}</span>
                      <span className="record-main">
                        <strong>{e.solicitudVista?.donante?.nombre}</strong>
                        <small>{e.placa} · {fmtDate(e.entrega.momento_programado)}</small>
                      </span>
                      <StatusBadge label={st.label} tone={st.tone} />
                    </div>
                  );
                })}
                {entregas.filter((e) => e.entrega.situacion_entrega !== 'COMPLETADO').length === 0 && (
                  <p className="panel-empty">No hay entregas en curso.</p>
                )}
              </div>
            </section>
          </div>

          <div className="panel-columns">
            <section className="panel-card">
              <div className="panel-card-head">
                <div>
                  <h2>Uso de capacidad diaria</h2>
                  <p>Cuánto de tu capacidad está comprometida con solicitudes aceptadas.</p>
                </div>
                <span className="capacity-figure">{fmtQty(kgRecibidos)} / {fmtQty(capacidad)} kg</span>
              </div>
              <div className="capacity-bar"><span style={{ width: `${usoCapacidad}%` }} /></div>
              <div className="capacity-foot">
                <span>{usoCapacidad}% de capacidad utilizada</span>
                <span>{fmtQty(Math.max(0, capacidad - kgRecibidos))} kg libres</span>
              </div>
            </section>

            <section className="panel-card">
              <div className="panel-card-head">
                <div>
                  <h2>Ficha de la organización</h2>
                  <p>Estado del registro y datos de contacto.</p>
                </div>
                <StatusBadge label={status.label} tone={status.tone} />
              </div>
              <dl className="summary-list">
                <div><dt>Tipo</dt><dd>{getTipoOrganizacion(db, org.tipo_organizacion_id)}</dd></div>
                <div><dt>Dirección</dt><dd>{org.direccion}</dd></div>
                <div><dt>Teléfono</dt><dd>{org.telefono}</dd></div>
                <div><dt>Vehículos</dt><dd>{flota.vehiculos.length} registrados</dd></div>
                <div><dt>Encargados</dt><dd>{flota.encargados.length} personas</dd></div>
              </dl>
              <div className="checklist checklist--compact">
                <div className={org.estado === 'VERIFICADA' ? 'is-done' : ''}><BadgeCheck size={15} /> Verificación de la organización</div>
                <div className={org.latitud ? 'is-done' : ''}><MapPin size={15} /> Ubicación georreferenciada</div>
                <div className={flota.vehiculos.length > 0 ? 'is-done' : ''}><Car size={15} /> Flota registrada</div>
              </div>
            </section>
          </div>
        </>
      )}

      {tab === 'solicitudes' && (
        <section className="panel-card">
          <div className="panel-card-head">
            <div>
              <h2>Mis solicitudes</h2>
              <p>Pedidos enviados a donantes, con su estado y coordinación de recojo.</p>
            </div>
            <button className="btn btn--dark btn--sm" onClick={() => navigate('/')}><Plus size={15} /> Nueva solicitud</button>
          </div>

          <div className="request-list">
            {solicitudes.map((s) => {
              const st = SOLICITUD_STATUS[s.solicitud.estado];
              const entregaActiva = s.entrega
                && s.entrega.situacion_entrega !== 'FALLIDO'
                && s.entrega.situacion_entrega !== 'CANCELADA';
              const puedeProgramar = s.solicitud.estado === 'ACEPTADA' && !entregaActiva;
              return (
                <article className="request-record" key={s.solicitud.id}>
                  <div className="request-record-head">
                    <div>
                      <strong>{s.donante?.nombre}</strong>
                      <span>{s.donacion?.direccion_recojo} · {fmtDate(s.solicitud.fecha_solicitud)}</span>
                    </div>
                    <StatusBadge label={st.label} tone={st.tone} />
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
                          <span className="request-record-note"><Clock size={13} /> Esperando respuesta del donante</span>
                          <button className="btn btn--ghost btn--sm" onClick={() => { cancelarSolicitud(s.solicitud.id); toast('Solicitud cancelada.'); }}>
                            Cancelar
                          </button>
                        </>
                      )}
                      {solicitudEntregaState(s, puedeProgramar, () => setProgramar(s.solicitud.id), () => setTab('entregas'))}
                      {s.solicitud.estado === 'RECHAZADA' && <span className="request-record-note">El donante no pudo aceptar este pedido.</span>}
                    </div>
                  </div>
                </article>
              );
            })}
            {solicitudes.length === 0 && (
              <div className="empty-state empty-state--inline">
                <h3>Aún no tienes solicitudes</h3>
                <p>Explora las donaciones disponibles y pide lo que necesita tu comunidad.</p>
                <button className="btn btn--dark" onClick={() => navigate('/')}>Explorar donaciones</button>
              </div>
            )}
          </div>
        </section>
      )}

      {tab === 'entregas' && (
        <section className="panel-card">
          <div className="panel-card-head">
            <div>
              <h2>Entregas</h2>
              <p>Ruta, vehículo, encargados e incidencias de cada recojo.</p>
            </div>
          </div>

          <div className="delivery-list">
            {entregas.map((e) => {
              const st = ENTREGA_STATUS[e.entrega.situacion_entrega];
              return (
                <article className="delivery-card" key={e.entrega.id}>
                  <div className="delivery-head">
                    <div>
                      <span className="delivery-route">
                        <Building2 size={14} /> {e.solicitudVista?.donante?.nombre}
                        <ArrowRight size={13} /> <MapPin size={14} /> {db.distritos.find((d) => d.id === e.solicitudVista?.donacion?.distrito_id)?.nombre}
                      </span>
                      <strong>{e.solicitudVista?.items.map((i) => i.alimento).slice(0, 2).join(' · ')}</strong>
                    </div>
                    <StatusBadge label={st.label} tone={st.tone} />
                  </div>

                  <div className="delivery-timeline">
                    <div className={e.entrega.situacion_entrega !== 'CANCELADA' ? 'is-on' : ''}>
                      <span><CalendarClock size={14} /></span>
                      <div><strong>Programado</strong><small>{fmtDate(e.entrega.momento_programado)}</small></div>
                    </div>
                    <div className={['EN_RUTA', 'COMPLETADO'].includes(e.entrega.situacion_entrega) ? 'is-on' : ''}>
                      <span><Navigation size={14} /></span>
                      <div><strong>En ruta</strong><small>{e.entrega.momento_salida ? fmtDate(e.entrega.momento_salida) : 'Pendiente'}</small></div>
                    </div>
                    <div className={e.entrega.situacion_entrega === 'COMPLETADO' ? 'is-on' : ''}>
                      <span><BadgeCheck size={14} /></span>
                      <div><strong>Completado</strong><small>{e.entrega.momento_llegada ? fmtDate(e.entrega.momento_llegada) : 'Pendiente'}</small></div>
                    </div>
                  </div>

                  <div className="delivery-meta">
                    <span><Car size={14} /> {e.vehiculo} · {e.placa}</span>
                    <span><Users size={14} /> {e.encargados.map((enc) => enc.nombre).join(', ') || 'Sin encargado'}</span>
                    <span><Package size={14} /> {fmtQty(e.solicitudVista?.totalUnidades ?? 0)} unidades</span>
                  </div>

                  {e.incidencias.length > 0 && (
                    <div className="delivery-incidents">
                      {e.incidencias.map((inc) => (
                        <div key={inc.id} className="delivery-incident">
                          <span className={`badge badge--${INCIDENCIA_STATUS[inc.estado]?.tone ?? 'neutral'}`}>
                            {INCIDENCIA_STATUS[inc.estado]?.label ?? inc.estado}
                          </span>
                          <strong>{inc.tipo}</strong>
                          <p>{inc.descripcion}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {e.calificacion && (
                    <div className="delivery-rating">
                      <Star size={14} /> Calificada con {e.calificacion.puntaje}/5
                      {e.calificacion.comentario && <span>· “{e.calificacion.comentario}”</span>}
                    </div>
                  )}

                  <div className="delivery-actions">
                    {e.entrega.situacion_entrega === 'PROGRAMADO' && (
                      <button className="btn btn--dark btn--sm" onClick={() => { actualizarEntrega(e.entrega.id, 'EN_RUTA'); toast('Entrega en ruta. Se registró la hora de salida.'); }}>
                        <Navigation size={14} /> Iniciar ruta
                      </button>
                    )}
                    {e.entrega.situacion_entrega === 'EN_RUTA' && (
                      <button className="btn btn--dark btn--sm" onClick={() => { actualizarEntrega(e.entrega.id, 'COMPLETADO'); toast('Entrega completada y firmada. La donación quedó como entregada.'); }}>
                        <Check size={14} /> Marcar entregada
                      </button>
                    )}
                    {['PROGRAMADO', 'EN_RUTA'].includes(e.entrega.situacion_entrega) && (
                      <button className="btn btn--outline btn--sm" onClick={() => setIncidencia(e.entrega.id)}>
                        <TriangleAlert size={14} /> Reportar incidencia
                      </button>
                    )}
                    {e.entrega.situacion_entrega === 'COMPLETADO' && !e.calificacion && (
                      <button className="btn btn--outline btn--sm" onClick={() => setCalificar(e.entrega.id)}>
                        <Star size={14} /> Calificar al donante
                      </button>
                    )}
                    <span className="delivery-updated">Actualizado {fmtRelative(e.entrega.fecha_actualizacion)}</span>
                  </div>
                </article>
              );
            })}
            {entregas.length === 0 && <p className="panel-empty">Aún no hay entregas programadas.</p>}
          </div>
        </section>
      )}

      {tab === 'flota' && (
        <div className="panel-columns panel-columns--wide-left">
          <section className="panel-card">
            <div className="panel-card-head">
              <div>
                <h2>Vehículos</h2>
                <p>Unidades disponibles para los recojos de la organización.</p>
              </div>
              <span className="panel-count">{flota.vehiculos.length}</span>
            </div>
            <div className="fleet-grid">
              {flota.vehiculos.map((v) => (
                <div className="fleet-card" key={v.id}>
                  <span className="fleet-icon"><Car size={20} /></span>
                  <div>
                    <strong>{v.nro_placa}</strong>
                    <span>{v.marca_vehiculo} {v.modelo_vehiculo}</span>
                    <small>{getTipoVehiculo(db, v.tipo_vehiculo_id)} · {fmtQty(v.capacidad_carga_kg ?? 0)} kg</small>
                  </div>
                </div>
              ))}
              {flota.vehiculos.length === 0 && <p className="panel-empty">No hay vehículos registrados.</p>}
            </div>
          </section>

          <section className="panel-card">
            <div className="panel-card-head">
              <div>
                <h2>Encargados</h2>
                <p>Personas que firman y responden por la entrega.</p>
              </div>
              <span className="panel-count">{flota.encargados.length}</span>
            </div>
            <div className="people-list">
              {flota.encargados.map((p) => (
                <div className="person-row" key={p.id}>
                  <span className="avatar avatar--sm">{p.nombres[0]}{p.apellidos[0]}</span>
                  <div>
                    <strong>{p.nombres} {p.apellidos}</strong>
                    <span>{p.nro_documento} · {p.telefono}</span>
                  </div>
                  <ShieldCheck size={16} className="person-ok" />
                </div>
              ))}
              {flota.encargados.length === 0 && <p className="panel-empty">No hay encargados registrados.</p>}
            </div>
          </section>
        </div>
      )}

      <ProgramarEntregaDialog
        open={programar !== null}
        onClose={() => setProgramar(null)}
        solicitudId={programar}
        orgId={org.id}
      />
      <IncidenciaDialog open={incidencia !== null} onClose={() => setIncidencia(null)} entregaId={incidencia} />
      <CalificarDialog open={calificar !== null} onClose={() => setCalificar(null)} entregaId={calificar} />
    </PanelShell>
  );
}

function solicitudEntregaState(
  s: { entrega?: { situacion_entrega: string } },
  puedeProgramar: boolean,
  onProgramar: () => void,
  onVer: () => void,
) {
  if (puedeProgramar) {
    return (
      <button className="btn btn--dark btn--sm" onClick={onProgramar}>
        <Truck size={14} /> Programar entrega
      </button>
    );
  }
  if (s.entrega) {
    return (
      <button className="btn btn--outline btn--sm" onClick={onVer}>
        Ver entrega <ArrowRight size={14} />
      </button>
    );
  }
  return null;
}

// El hook se usa solo dentro del componente; este helper evita repetir el toast.
function ProgramarEntregaDialog({ open, onClose, solicitudId, orgId }: {
  open: boolean; onClose: () => void; solicitudId: number | null; orgId: number;
}) {
  const { db, programarEntrega } = useStore();
  const toast = useToast();
  const flota = getFlotaDeOrganizacion(db, orgId);
  const [vehiculoId, setVehiculoId] = useState<number>(flota.vehiculos[0]?.id ?? 0);
  const [encargadoId, setEncargadoId] = useState<number>(flota.encargados[0]?.id ?? 0);
  const [momento, setMomento] = useState<string>(defaultDateTime());

  const enviar = () => {
    if (!solicitudId || !vehiculoId) {
      toast('Selecciona un vehículo para la entrega.', 'error');
      return;
    }
    const result = programarEntrega(solicitudId, vehiculoId, new Date(momento).toISOString(), encargadoId || undefined);
    if (!result.ok) {
      toast(result.error ?? 'No se pudo programar la entrega.', 'error');
      return;
    }
    toast('Entrega programada. Ya aparece en tu tablero de entregas.');
    onClose();
  };

  if (!open) return null;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Programar recojo"
      eyebrow="Coordina vehículo, encargado y horario"
      footer={
        <div className="dialog-actions">
          <button className="btn btn--ghost" onClick={onClose}>Cancelar</button>
          <button className="btn btn--dark" onClick={enviar}><Truck size={15} /> Programar entrega</button>
        </div>
      }
    >
      {flota.vehiculos.length === 0 ? (
        <div className="inline-alert inline-alert--warn">
          <TriangleAlert size={18} />
          <div><strong>No tienes vehículos registrados</strong><p>Agrega una unidad a tu flota antes de programar el recojo.</p></div>
        </div>
      ) : (
        <div className="form-grid">
          <label className="field">
            <span>Vehículo</span>
            <select value={vehiculoId} onChange={(e) => setVehiculoId(Number(e.target.value))}>
              {flota.vehiculos.map((v) => (
                <option key={v.id} value={v.id}>{v.nro_placa} · {v.marca_vehiculo} {v.modelo_vehiculo}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Encargado</span>
            <select value={encargadoId} onChange={(e) => setEncargadoId(Number(e.target.value))}>
              <option value={0}>Sin asignar</option>
              {flota.encargados.map((p) => (
                <option key={p.id} value={p.id}>{p.nombres} {p.apellidos}</option>
              ))}
            </select>
          </label>
          <label className="field field--full">
            <span>Fecha y hora programada</span>
            <input type="datetime-local" value={momento} onChange={(e) => setMomento(e.target.value)} />
          </label>
        </div>
      )}
    </Dialog>
  );
}

function IncidenciaDialog({ open, onClose, entregaId }: { open: boolean; onClose: () => void; entregaId: number | null }) {
  const { db, crearIncidencia } = useStore();
  const toast = useToast();
  const [tipoId, setTipoId] = useState(db.tipoIncidencia[0]?.id ?? 1);
  const [descripcion, setDescripcion] = useState('');

  const enviar = () => {
    if (!entregaId || !descripcion.trim()) {
      toast('Describe brevemente lo ocurrido.', 'error');
      return;
    }
    crearIncidencia(entregaId, tipoId, descripcion.trim());
    toast('Incidencia registrada. Quedará asociada a la entrega.');
    setDescripcion('');
    onClose();
  };

  if (!open) return null;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Reportar incidencia"
      eyebrow="Queda vinculada a la entrega y al usuario que reporta"
      footer={
        <div className="dialog-actions">
          <button className="btn btn--ghost" onClick={onClose}>Cancelar</button>
          <button className="btn btn--dark" onClick={enviar}><Send size={15} /> Registrar incidencia</button>
        </div>
      }
    >
      <div className="form-grid">
        <label className="field field--full">
          <span>Tipo de incidencia</span>
          <select value={tipoId} onChange={(e) => setTipoId(Number(e.target.value))}>
            {db.tipoIncidencia.map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}
          </select>
        </label>
        <label className="field field--full">
          <span>Descripción</span>
          <textarea value={descripcion} onChange={(e) => setDescripcion(e.target.value)} rows={4} placeholder="¿Qué pasó durante la entrega? Incluye hora y detalles útiles." />
        </label>
      </div>
    </Dialog>
  );
}

function CalificarDialog({ open, onClose, entregaId }: { open: boolean; onClose: () => void; entregaId: number | null }) {
  const { crearCalificacion } = useStore();
  const toast = useToast();
  const [puntaje, setPuntaje] = useState(5);
  const [comentario, setComentario] = useState('');

  const enviar = () => {
    if (!entregaId) return;
    const result = crearCalificacion(entregaId, puntaje, comentario);
    if (!result.ok) {
      toast(result.error ?? 'No se pudo registrar la calificación.', 'error');
      return;
    }
    toast('Calificación registrada. Gracias por mantener la red confiable.');
    setComentario('');
    onClose();
  };

  if (!open) return null;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Calificar al donante"
      eyebrow="Tu evaluación alimenta la reputación de la red"
      footer={
        <div className="dialog-actions">
          <button className="btn btn--ghost" onClick={onClose}>Cancelar</button>
          <button className="btn btn--dark" onClick={enviar}><Star size={15} /> Enviar calificación</button>
        </div>
      }
    >
      <div className="rating-picker">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} className={n <= puntaje ? 'is-active' : ''} onClick={() => setPuntaje(n)} aria-label={`${n} estrellas`}>
            <Star size={26} />
          </button>
        ))}
        <span>{puntaje} de 5</span>
      </div>
      <label className="field">
        <span>Comentario <em>(opcional)</em></span>
        <textarea value={comentario} onChange={(e) => setComentario(e.target.value)} rows={3} placeholder="¿Cómo fue la coordinación y el estado de los alimentos?" />
      </label>
    </Dialog>
  );
}

function defaultDateTime() {
  const d = new Date(Date.now() + 86400000);
  d.setHours(9, 0, 0, 0);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
