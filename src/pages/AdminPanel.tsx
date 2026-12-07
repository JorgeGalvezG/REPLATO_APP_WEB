import { useMemo, useState } from 'react';
import {
  ArrowRight, Building2, Check, Inbox, Package, Scale, Search,
  ShieldCheck, Star, Truck, TriangleAlert, Users, X,
} from 'lucide-react';
import { PanelShell, StatCard } from '../components/PanelShell';
import { StatusBadge } from '../components/StatusBadge';
import { useToast } from '../components/Toast';
import { useStore } from '../lib/store';
import {
  getMetricasAdmin, getPorVencer, getReputacionUsuarios, getResumenOrganizaciones,
  getStockDisponible,
} from '../lib/selectors';
import {
  DONATION_STATUS, fmtDate, fmtQty, INCIDENCIA_STATUS, ORG_STATUS,
} from '../lib/format';

type Tab = 'resumen' | 'stock' | 'organizaciones' | 'reputacion' | 'caducidad';

export function AdminPanel() {
  const { db, actualizarEstadoOrganizacion } = useStore();
  const toast = useToast();
  const [tab, setTab] = useState<Tab>('resumen');
  const [q, setQ] = useState('');

  const metricas = getMetricasAdmin(db);
  const stock = getStockDisponible(db);
  const orgResumen = getResumenOrganizaciones(db);
  const reputacion = getReputacionUsuarios(db);
  const porVencer = getPorVencer(db);
  const pendientes = db.organizaciones.filter((o) => o.estado === 'PENDIENTE');

  const categorias = useMemo(() => {
    const map = new Map<string, number>();
    stock.forEach((row) => map.set(row.categoria, (map.get(row.categoria) ?? 0) + row.disponible));
    return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
  }, [stock]);

  const distritos = useMemo(() => {
    const map = new Map<string, number>();
    db.donaciones
      .filter((d) => d.estado === 'PUBLICADA' || d.estado === 'RESERVADA')
      .forEach((d) => {
        const nombre = db.distritos.find((x) => x.id === d.distrito_id)?.nombre ?? 'Lima';
        map.set(nombre, (map.get(nombre) ?? 0) + 1);
      });
    return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
  }, [db]);

  const estados = useMemo(() => {
    const map = new Map<string, number>();
    db.donaciones.forEach((d) => map.set(d.estado, (map.get(d.estado) ?? 0) + 1));
    return map;
  }, [db.donaciones]);

  const filtradas = orgResumen.filter((r) => !q || r.org.nombre.toLowerCase().includes(q.toLowerCase()));

  const exportarStock = () => {
    const header = 'Detalle,Alimento,Categoria,Donante,Distrito,Unidad,Disponible\n';
    const rows = stock
      .map((r) => {
        const donante = db.donantes.find((d) => d.id === r.donacion.donante_id)?.nombre ?? '';
        const distrito = db.distritos.find((d) => d.id === r.donacion.distrito_id)?.nombre ?? '';
        return [
          r.detalle.id,
          r.alimento?.nombre ?? '',
          r.categoria,
          donante,
          distrito,
          r.unidad,
          r.disponible,
        ].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',');
      })
      .join('\n');
    const blob = new Blob([`\uFEFF${header}${rows}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'replato-stock-disponible.csv';
    a.click();
    URL.revokeObjectURL(url);
    toast('Stock exportado a CSV.');
  };

  const verificar = (id: number, estado: 'VERIFICADA' | 'RECHAZADA') => {
    const org = db.organizaciones.find((o) => o.id === id);
    actualizarEstadoOrganizacion(id, estado);
    toast(`${org?.nombre ?? 'Organización'} quedó ${estado.toLowerCase()}.`);
  };

  return (
    <PanelShell
      accent="admin"
      eyebrow="Administración · Replato"
      title="Sala de control"
      subtitle="Estado de la red, stock disponible, reputación y alertas de vencimiento."
      tabs={[
        { key: 'resumen', label: 'Resumen' },
        { key: 'stock', label: 'Stock disponible', count: stock.length },
        { key: 'organizaciones', label: 'Organizaciones', count: db.organizaciones.length },
        { key: 'reputacion', label: 'Reputación', count: reputacion.length },
        { key: 'caducidad', label: 'Por vencer', count: porVencer.length },
      ]}
      active={tab}
      onChange={(k) => setTab(k as Tab)}
      actions={<span className="admin-id"><ShieldCheck size={14} /> Acceso administrador</span>}
    >
      {tab === 'resumen' && (
        <>
          <div className="stat-grid stat-grid--six">
            <StatCard label="Donaciones activas" value={metricas.donacionesActivas} hint={`${metricas.totalDonaciones} donaciones históricas`} icon={<Package size={17} />} tone="green" />
            <StatCard label="Stock disponible" value={`${fmtQty(metricas.kgDisponibles)} kg`} hint={`${stock.length} líneas con stock`} icon={<Scale size={17} />} />
            <StatCard label="Organizaciones" value={metricas.organizaciones} hint={`${metricas.verificadas} verificadas`} icon={<Building2 size={17} />} tone="terracotta" />
            <StatCard label="Solicitudes pendientes" value={metricas.solicitudesPendientes} hint="esperando respuesta del donante" icon={<Inbox size={17} />} tone="amber" />
            <StatCard label="Entregas completadas" value={metricas.entregasCompletadas} hint={`${metricas.entregasEnRuta} unidades en ruta`} icon={<Truck size={17} />} />
            <StatCard label="Incidencias abiertas" value={metricas.incidenciasAbiertas} hint={`Calificación ${metricas.promedioCalificacion.toFixed(1)} / 5`} icon={<TriangleAlert size={17} />} tone="amber" />
          </div>

          <div className="admin-charts">
            <section className="panel-card">
              <div className="panel-card-head">
                <div>
                  <h2>Stock por categoría</h2>
                  <p>Unidades disponibles en donaciones abiertas.</p>
                </div>
              </div>
              <div className="bar-chart">
                {categorias.map(([nombre, valor], i) => {
                  const max = categorias[0]?.[1] || 1;
                  return (
                    <div className="bar-row" key={nombre}>
                      <span className="bar-label">{nombre}</span>
                      <span className="bar-track">
                        <span className={`bar-fill bar-fill--${i % 4}`} style={{ width: `${Math.max(4, (valor / max) * 100)}%` }} />
                      </span>
                      <span className="bar-value">{fmtQty(valor)}</span>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="panel-card">
              <div className="panel-card-head">
                <div>
                  <h2>Estado de las donaciones</h2>
                  <p>Distribución del histórico registrado.</p>
                </div>
              </div>
              <DonutChart estados={estados} total={db.donaciones.length} />
            </section>

            <section className="panel-card">
              <div className="panel-card-head">
                <div>
                  <h2>Donaciones por distrito</h2>
                  <p>Publicaciones activas en los distritos con mayor actividad.</p>
                </div>
              </div>
              <div className="rank-list">
                {distritos.map(([nombre, valor], i) => (
                  <div className="rank-row" key={nombre}>
                    <span className="rank-index">{String(i + 1).padStart(2, '0')}</span>
                    <span className="rank-name">{nombre}</span>
                    <span className="rank-bar"><span style={{ width: `${(valor / (distritos[0]?.[1] || 1)) * 100}%` }} /></span>
                    <strong>{valor}</strong>
                  </div>
                ))}
              </div>
            </section>

            <section className="panel-card">
              <div className="panel-card-head">
                <div>
                  <h2>Verificaciones pendientes</h2>
                  <p>Organizaciones esperando aprobación para solicitar alimentos.</p>
                </div>
                <span className="panel-count">{pendientes.length}</span>
              </div>
              <div className="verify-list">
                {pendientes.slice(0, 4).map((org) => (
                  <div className="verify-row" key={org.id}>
                    <span className="avatar avatar--sm avatar--organizacion"><Building2 size={14} /></span>
                    <div>
                      <strong>{org.nombre}</strong>
                      <span>{db.tipoOrganizacion.find((t) => t.id === org.tipo_organizacion_id)?.nombre} · {org.ruc}</span>
                    </div>
                    <div className="verify-actions">
                      <button className="icon-button icon-button--ok" onClick={() => verificar(org.id, 'VERIFICADA')} title="Verificar"><Check size={14} /></button>
                      <button className="icon-button icon-button--no" onClick={() => verificar(org.id, 'RECHAZADA')} title="Rechazar"><X size={14} /></button>
                    </div>
                  </div>
                ))}
                {pendientes.length === 0 && <p className="panel-empty">Todas las organizaciones están revisadas.</p>}
              </div>
            </section>
          </div>

          <section className="panel-card">
            <div className="panel-card-head">
              <div>
                <h2>Actividad reciente</h2>
                <p>Últimas solicitudes registradas en la plataforma.</p>
              </div>
              <button className="link-arrow" onClick={() => setTab('organizaciones')}>Ver organizaciones <ArrowRight size={15} /></button>
            </div>
            <div className="activity-list">
              {[...db.solicitudes]
                .sort((a, b) => new Date(b.fecha_solicitud).getTime() - new Date(a.fecha_solicitud).getTime())
                .slice(0, 6)
                .map((s) => {
                  const org = db.organizaciones.find((o) => o.id === s.organizacion_id);
                  const donacion = db.donaciones.find((d) => d.id === s.donacion_id);
                  const donante = db.donantes.find((d) => d.id === donacion?.donante_id);
                  const st = s.estado === 'PENDIENTE' ? { label: 'Pendiente', tone: 'amber' } : s.estado === 'ACEPTADA' ? { label: 'Aceptada', tone: 'green' } : s.estado === 'RECHAZADA' ? { label: 'Rechazada', tone: 'red' } : { label: 'Cancelada', tone: 'neutral' };
                  return (
                    <div className="activity-row" key={s.id}>
                      <span className="activity-dot" />
                      <div className="activity-main">
                        <strong>{org?.nombre}</strong>
                        <span>solicitó alimentos a {donante?.nombre}</span>
                      </div>
                      <span className="activity-date">{fmtDate(s.fecha_solicitud)}</span>
                      <StatusBadge label={st.label} tone={st.tone} />
                    </div>
                  );
                })}
            </div>
          </section>
        </>
      )}

      {tab === 'stock' && (
        <section className="panel-card">
          <div className="panel-card-head">
            <div>
              <h2>Stock disponible por detalle</h2>
              <p>Equivale a la consulta de disponibilidad de tu script SQL: cantidad menos lo reservado en solicitudes vigentes.</p>
            </div>
            <button className="btn btn--outline btn--sm" onClick={exportarStock}>Exportar CSV</button>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Alimento</th>
                  <th>Donante</th>
                  <th>Distrito</th>
                  <th>Conservación</th>
                  <th>Vence</th>
                  <th className="ta-right">Disponible</th>
                  <th>Ocupación</th>
                </tr>
              </thead>
              <tbody>
                {stock.map((row) => {
                  const donante = db.donantes.find((d) => d.id === row.donacion.donante_id);
                  const distrito = db.distritos.find((d) => d.id === row.donacion.distrito_id);
                  const pct = row.detalle.cantidad > 0 ? Math.round((row.disponible / row.detalle.cantidad) * 100) : 0;
                  return (
                    <tr key={row.detalle.id}>
                      <td className="cell-mono">{row.detalle.id}</td>
                      <td>
                        <div className="cell-strong">{row.alimento?.nombre}</div>
                        <div className="cell-sub">{row.categoria}</div>
                      </td>
                      <td>{donante?.nombre}</td>
                      <td>{distrito?.nombre}</td>
                      <td>
                        <span className={`pill ${row.detalle.tipo_conservacion === 'POR_CADUCAR' ? 'pill--amber' : 'pill--neutral'}`}>
                          {row.detalle.tipo_conservacion === 'POR_CADUCAR' ? 'Por vencer' : 'Preparada'}
                        </span>
                      </td>
                      <td>{row.detalle.fecha_vencimiento ? fmtDate(row.detalle.fecha_vencimiento) : '—'}</td>
                      <td className="ta-right"><strong>{fmtQty(row.disponible)}</strong> <span className="cell-sub">{row.unidad}</span></td>
                      <td>
                        <span className="mini-progress"><span style={{ width: `${pct}%` }} /></span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {stock.length === 0 && <p className="panel-empty">No hay stock disponible en este momento.</p>}
        </section>
      )}

      {tab === 'organizaciones' && (
        <section className="panel-card">
          <div className="panel-card-head">
            <div>
              <h2>Solicitudes y entregas por organización</h2>
              <p>Consulta agregada del comportamiento de cada organización en la red.</p>
            </div>
            <label className="filter-search filter-search--sm">
              <Search size={15} />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar organización…" />
            </label>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Organización</th>
                  <th>Tipo</th>
                  <th>Distrito</th>
                  <th className="ta-right">Solicitudes</th>
                  <th className="ta-right">Aceptadas</th>
                  <th className="ta-right">Completadas</th>
                  <th>Estado</th>
                  <th>Acción</th>
                </tr>
              </thead>
              <tbody>
                {filtradas.map((row) => {
                  const st = ORG_STATUS[row.org.estado];
                  const distrito = db.distritos.find((d) => d.id === row.org.distrito_id);
                  return (
                    <tr key={row.org.id}>
                      <td className="cell-strong">{row.org.nombre}</td>
                      <td>{db.tipoOrganizacion.find((t) => t.id === row.org.tipo_organizacion_id)?.nombre}</td>
                      <td>{distrito?.nombre}</td>
                      <td className="ta-right">{row.totalSolicitudes}</td>
                      <td className="ta-right">{row.aceptadas}</td>
                      <td className="ta-right"><strong>{row.completadas}</strong></td>
                      <td><StatusBadge label={st.label} tone={st.tone} /></td>
                      <td>
                        {row.org.estado === 'PENDIENTE' ? (
                          <div className="table-actions">
                            <button className="icon-button icon-button--ok" onClick={() => verificar(row.org.id, 'VERIFICADA')} title="Verificar"><Check size={14} /></button>
                            <button className="icon-button icon-button--no" onClick={() => verificar(row.org.id, 'RECHAZADA')} title="Rechazar"><X size={14} /></button>
                          </div>
                        ) : (
                          <span className="cell-sub">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {filtradas.length === 0 && <p className="panel-empty">No encontramos organizaciones con ese criterio.</p>}
        </section>
      )}

      {tab === 'reputacion' && (
        <>
          <div className="stat-grid">
            <StatCard label="Calificación promedio" value={`${metricas.promedioCalificacion.toFixed(2)} / 5`} hint={`${db.calificaciones.length} calificaciones registradas`} icon={<Star size={17} />} tone="terracotta" />
            <StatCard label="Usuarios evaluados" value={new Set(db.calificaciones.map((c) => c.evaluado_id)).size} hint="con al menos una calificación" icon={<Users size={17} />} />
            <StatCard label="Incidencias abiertas" value={metricas.incidenciasAbiertas} hint={`${db.incidencias.length} incidencias históricas`} icon={<TriangleAlert size={17} />} tone="amber" />
            <StatCard label="Entregas calificadas" value={new Set(db.calificaciones.map((c) => c.entrega_id)).size} hint={`de ${db.entregas.length} entregas`} icon={<Truck size={17} />} tone="green" />
          </div>

          <section className="panel-card">
            <div className="panel-card-head">
              <div>
                <h2>Reputación por usuario</h2>
                <p>Promedio de calificaciones e incidencias reportadas. Ordenado de menor a mayor puntaje.</p>
              </div>
            </div>
            <div className="reputation-list">
              {reputacion.map((row) => (
                <div className="reputation-row" key={row.usuario.id}>
                  <span className={`avatar avatar--sm avatar--${row.usuario.rol.toLowerCase()}`}>
                    {row.usuario.rol === 'ADMIN' ? 'AD' : row.usuario.rol === 'DONANTE' ? 'DO' : 'OR'}
                  </span>
                  <div className="reputation-main">
                    <strong>{row.usuario.correo}</strong>
                    <span>{row.usuario.rol} · {row.cantidadCalificaciones} calificaciones · {row.incidencias} incidencias</span>
                  </div>
                  <div className="reputation-score">
                    <span className="stars" aria-label={`${row.promedio?.toFixed(2) ?? 'sin'} estrellas`}>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star key={n} size={13} className={row.promedio && n <= Math.round(row.promedio) ? 'is-filled' : ''} />
                      ))}
                    </span>
                    <strong>{row.promedio ? row.promedio.toFixed(2) : '—'}</strong>
                  </div>
                  <div className="reputation-inc">
                    {row.incidencias > 0 ? (
                      <span className="pill pill--amber">{row.incidencias} inc.</span>
                    ) : (
                      <span className="pill pill--green">Sin incidencias</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="panel-card">
            <div className="panel-card-head">
              <div>
                <h2>Incidencias registradas</h2>
                <p>Casos reportados sobre entregas y su estado de resolución.</p>
              </div>
            </div>
            <div className="incident-grid">
              {db.incidencias.slice(0, 8).map((inc) => {
                const tipo = db.tipoIncidencia.find((t) => t.id === inc.tipo_incidencia_id)?.nombre;
                const st = INCIDENCIA_STATUS[inc.estado];
                return (
                  <div className="incident-card" key={inc.id}>
                    <div className="incident-head">
                      <span className={`badge badge--${st.tone}`}>{st.label}</span>
                      <span className="cell-mono">Entrega #{inc.entrega_id}</span>
                    </div>
                    <strong>{tipo}</strong>
                    <p>{inc.descripcion}</p>
                    <small>{fmtDate(inc.fecha_reporte)}</small>
                  </div>
                );
              })}
            </div>
          </section>
        </>
      )}

      {tab === 'caducidad' && (
        <section className="panel-card">
          <div className="panel-card-head">
            <div>
              <h2>Alimentos próximos a vencer</h2>
              <p>Solo lotes vigentes con fecha futura. Prioriza la coordinación de los que vencen primero.</p>
            </div>
            <span className="panel-count">{porVencer.length}</span>
          </div>
          <div className="expiry-list">
            {porVencer.map((row) => {
              const dias = row.dias ?? 0;
              const urgent = dias <= 2;
              return (
                <div className={`expiry-row ${urgent ? 'is-urgent' : ''}`} key={row.detalle.id}>
                  <div className={`expiry-days ${urgent ? 'is-urgent' : ''}`}>
                    <strong>{dias === 0 ? 'Hoy' : dias}</strong>
                    <span>{dias === 0 ? 'vence' : dias === 1 ? 'día' : 'días'}</span>
                  </div>
                  <div className="expiry-main">
                    <strong>{row.alimento}</strong>
                    <span>{row.donante} · {row.distrito}</span>
                  </div>
                  <div className="expiry-meta">
                    <span><Scale size={13} /> {fmtQty(row.detalle.cantidad)} {row.unidad}</span>
                    <span><Inbox size={13} /> {fmtQty(row.solicitado)} solicitado</span>
                    <span><Package size={13} /> {fmtQty(row.disponible)} disponible</span>
                  </div>
                  <div className="expiry-status">
                    {row.donacion && <StatusBadge label={DONATION_STATUS[row.donacion.estado]?.label ?? row.donacion.estado} tone={DONATION_STATUS[row.donacion.estado]?.tone ?? 'neutral'} />}
                    <span className="expiry-date">Vence {fmtDate(row.detalle.fecha_vencimiento)}</span>
                  </div>
                  {row.disponible > 0 && (
                    <span className="expiry-action"><TriangleAlert size={13} /> Coordinar recojo</span>
                  )}
                </div>
              );
            })}
          </div>
          {porVencer.length === 0 && <p className="panel-empty">No hay alimentos próximos a vencer.</p>}
        </section>
      )}
    </PanelShell>
  );
}

function DonutChart({ estados, total }: { estados: Map<string, number>; total: number }) {
  const colors: Record<string, string> = {
    PUBLICADA: '#2f6b4f',
    RESERVADA: '#c98b2e',
    ENTREGADA: '#3f6f8f',
    BORRADOR: '#b9ad97',
    VENCIDA: '#a8483b',
    CANCELADA: '#6f6656',
  };
  const entries = [...estados.entries()];
  let acc = 0;
  const segments = entries.map(([key, value]) => {
    const start = (acc / total) * 360;
    acc += value;
    const end = (acc / total) * 360;
    return `${colors[key] ?? '#999'} ${start}deg ${end}deg`;
  });
  const gradient = `conic-gradient(${segments.join(', ')})`;

  return (
    <div className="donut-wrap">
      <div className="donut" style={{ background: gradient }}>
        <div className="donut-hole">
          <strong>{total}</strong>
          <span>donaciones</span>
        </div>
      </div>
      <div className="donut-legend">
        {entries.map(([key, value]) => (
          <div key={key} className="donut-legend-row">
            <span className="donut-swatch" style={{ background: colors[key] ?? '#999' }} />
            <span>{DONATION_STATUS[key]?.label ?? key}</span>
            <strong>{value}</strong>
            <small>{Math.round((value / total) * 100)}%</small>
          </div>
        ))}
      </div>
    </div>
  );
}
