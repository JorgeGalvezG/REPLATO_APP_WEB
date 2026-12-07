import type {
  Alimento, Calificacion, Database, DetalleDonacion, DetalleSolicitud, Donacion,
  Donante, Entrega, Organizacion, Solicitud, Usuario,
} from '../types';
import { daysUntil } from './format';

const byId = <T extends { id: number }>(list: T[], id: number | null | undefined) =>
  list.find((x) => x.id === id);

export const getDistrito = (db: Database, id: number) => byId(db.distritos, id);
export const getAlimento = (db: Database, id: number) => byId(db.alimentos, id);
export const getUnidad = (db: Database, id: number) => byId(db.unidades, id);
export const getUsuario = (db: Database, id: number) => byId(db.usuarios, id);
export const getDonante = (db: Database, id: number) => byId(db.donantes, id);
export const getOrganizacion = (db: Database, id: number) => byId(db.organizaciones, id);
export const getVehiculo = (db: Database, id: number | null) => byId(db.vehiculos, id);
export const getEntrega = (db: Database, id: number) => byId(db.entregas, id);
export const getSolicitud = (db: Database, id: number) => byId(db.solicitudes, id);
export const getDonacion = (db: Database, id: number) => byId(db.donaciones, id);

export const getDonanteDeUsuario = (db: Database, usuarioId: number) =>
  db.donantes.find((d) => d.usuario_id === usuarioId);

export const getOrganizacionDeUsuario = (db: Database, usuarioId: number) =>
  db.organizaciones.find((o) => o.usuario_id === usuarioId);

export const getCategoriaNombre = (db: Database, alimentoId: number) => {
  const alimento = getAlimento(db, alimentoId);
  if (!alimento) return 'Sin categoría';
  return db.tipoAlimento.find((c) => c.id === alimento.categoria_id)?.nombre ?? 'Sin categoría';
};

export const getTipoDonante = (db: Database, id: number) =>
  db.tipoDonante.find((t) => t.id === id)?.nombre ?? 'Donante';

export const getTipoOrganizacion = (db: Database, id: number) =>
  db.tipoOrganizacion.find((t) => t.id === id)?.nombre ?? 'Organización';

export const getTipoVehiculo = (db: Database, id: number | undefined) =>
  db.tipoVehiculo.find((t) => t.id === id)?.nombre ?? 'Vehículo';

export const getTipoIncidencia = (db: Database, id: number) =>
  db.tipoIncidencia.find((t) => t.id === id)?.nombre ?? 'Incidencia';

export const getTipoDocumento = (db: Database, id: number) =>
  db.tipoDocumento.find((t) => t.id === id)?.nombre ?? 'Doc.';

/** Cantidad comprometida en solicitudes vigentes (PENDIENTE / ACEPTADA). */
export function cantidadReservada(db: Database, detalleId: number) {
  const vigentes = new Set(
    db.solicitudes.filter((s) => s.estado === 'PENDIENTE' || s.estado === 'ACEPTADA').map((s) => s.id),
  );
  return db.detalleSolicitud
    .filter((ds) => ds.detalle_donacion_id === detalleId && vigentes.has(ds.solicitud_id))
    .reduce((acc, ds) => acc + ds.cantidad, 0);
}

export interface ItemDisponible {
  detalle: DetalleDonacion;
  alimento: Alimento | undefined;
  categoria: string;
  unidad: string;
  reservado: number;
  disponible: number;
}

export function getItemsDisponibles(db: Database, donacionId: number): ItemDisponible[] {
  return db.detalleDonacion
    .filter((d) => d.donacion_id === donacionId)
    .map((detalle) => {
      const reservado = cantidadReservada(db, detalle.id);
      return {
        detalle,
        alimento: getAlimento(db, detalle.alimento_id),
        categoria: getCategoriaNombre(db, detalle.alimento_id),
        unidad: getUnidad(db, detalle.unidad_id)?.codigo ?? 'UND',
        reservado,
        disponible: Math.max(0, detalle.cantidad - reservado),
      };
    });
}

export interface DonacionVista {
  donacion: Donacion;
  donante: Donante | undefined;
  usuarioDonante: Usuario | undefined;
  distrito: string;
  items: ItemDisponible[];
  totalDisponible: number;
  totalKg: number;
  categorias: string[];
  refrigerado: boolean;
  porVencer: boolean;
  diasParaVencer: number | null;
  solicitudesVigentes: number;
  imagenCategoria: string;
}

export function getDonacionVista(db: Database, donacionId: number): DonacionVista | null {
  const donacion = getDonacion(db, donacionId);
  if (!donacion) return null;
  const items = getItemsDisponibles(db, donacionId);
  const donante = getDonante(db, donacion.donante_id);
  const categorias = [...new Set(items.map((i) => i.categoria))];
  const totalDisponible = items.reduce((acc, i) => acc + i.disponible, 0);
  const totalKg = items.reduce((acc, i) => {
    if (!i.detalle.peso_kg || !i.detalle.cantidad) return acc;
    return acc + i.detalle.peso_kg * (i.disponible / i.detalle.cantidad);
  }, 0);
  const dias = items
    .map((i) => daysUntil(i.detalle.fecha_vencimiento))
    .filter((d): d is number => d !== null);
  const minDias = dias.length ? Math.min(...dias) : null;
  const solicitudesVigentes = db.solicitudes.filter(
    (s) => s.donacion_id === donacionId && (s.estado === 'PENDIENTE' || s.estado === 'ACEPTADA'),
  ).length;

  return {
    donacion,
    donante,
    usuarioDonante: donante ? getUsuario(db, donante.usuario_id) : undefined,
    distrito: getDistrito(db, donacion.distrito_id)?.nombre ?? 'Lima',
    items,
    totalDisponible,
    totalKg,
    categorias,
    refrigerado: items.some((i) => i.alimento?.refrigeracion === 1),
    porVencer: items.some((i) => i.detalle.tipo_conservacion === 'POR_CADUCAR'),
    diasParaVencer: minDias,
    solicitudesVigentes,
    imagenCategoria: categorias[0] ?? 'Tubérculos y Hortalizas',
  };
}

export interface FiltrosMarketplace {
  q?: string;
  distritoId?: number | null;
  categoriaId?: number | null;
  refrigeracion?: 'todos' | 'si' | 'no';
  orden?: 'recientes' | 'vencen' | 'cantidad';
}

export function getMarketplace(db: Database, filtros: FiltrosMarketplace = {}) {
  const { q = '', distritoId = null, categoriaId = null, refrigeracion = 'todos', orden = 'recientes' } = filtros;
  const term = q.trim().toLowerCase();

  let rows = db.donaciones
    .filter((d) => d.estado === 'PUBLICADA' || d.estado === 'RESERVADA')
    .map((d) => getDonacionVista(db, d.id))
    .filter((v): v is DonacionVista => Boolean(v) && (v?.totalDisponible ?? 0) > 0);

  if (distritoId) rows = rows.filter((r) => r.donacion.distrito_id === distritoId);
  if (categoriaId) {
    rows = rows.filter((r) =>
      r.items.some((i) => getAlimento(db, i.detalle.alimento_id)?.categoria_id === categoriaId),
    );
  }
  if (refrigeracion !== 'todos') {
    rows = rows.filter((r) => (refrigeracion === 'si' ? r.refrigerado : !r.refrigerado));
  }
  if (term) {
    rows = rows.filter((r) => {
      const haystack = [
        r.donante?.nombre,
        r.distrito,
        r.donacion.detalle,
        ...r.items.map((i) => i.alimento?.nombre),
        ...r.categorias,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(term);
    });
  }

  rows.sort((a, b) => {
    if (orden === 'vencen') {
      const da = a.diasParaVencer ?? 999;
      const dbv = b.diasParaVencer ?? 999;
      return da - dbv;
    }
    if (orden === 'cantidad') return b.totalDisponible - a.totalDisponible;
    return new Date(b.donacion.fecha_publicacion).getTime() - new Date(a.donacion.fecha_publicacion).getTime();
  });

  return rows;
}

export interface SolicitudVista {
  solicitud: Solicitud;
  donacion: Donacion | undefined;
  organizacion: Organizacion | undefined;
  donante: Donante | undefined;
  items: {
    detalleSolicitud: DetalleSolicitud;
    detalleDonacion: DetalleDonacion | undefined;
    alimento: string;
    categoria: string;
    unidad: string;
    conservacion: string;
  }[];
  entrega: Entrega | undefined;
  totalUnidades: number;
  totalKg: number;
}

export function getSolicitudVista(db: Database, solicitudId: number): SolicitudVista | null {
  const solicitud = getSolicitud(db, solicitudId);
  if (!solicitud) return null;
  const donacion = getDonacion(db, solicitud.donacion_id);
  const organizacion = getOrganizacion(db, solicitud.organizacion_id);
  const donante = donacion ? getDonante(db, donacion.donante_id) : undefined;
  const items = db.detalleSolicitud
    .filter((ds) => ds.solicitud_id === solicitudId)
    .map((ds) => {
      const detalleDonacion = db.detalleDonacion.find((d) => d.id === ds.detalle_donacion_id);
      const alimento = detalleDonacion ? getAlimento(db, detalleDonacion.alimento_id) : undefined;
      return {
        detalleSolicitud: ds,
        detalleDonacion,
        alimento: alimento?.nombre ?? 'Alimento',
        categoria: detalleDonacion ? getCategoriaNombre(db, detalleDonacion.alimento_id) : '—',
        unidad: detalleDonacion ? getUnidad(db, detalleDonacion.unidad_id)?.codigo ?? 'UND' : 'UND',
        conservacion: detalleDonacion?.tipo_conservacion ?? 'PREPARADA',
      };
    });
  const entrega = db.entregas.find((e) => e.solicitud_id === solicitudId);
  const totalUnidades = items.reduce((acc, i) => acc + i.detalleSolicitud.cantidad, 0);
  const totalKg = items.reduce((acc, i) => {
    const peso = i.detalleDonacion?.peso_kg;
    const cant = i.detalleDonacion?.cantidad;
    if (!peso || !cant) return acc;
    return acc + peso * (i.detalleSolicitud.cantidad / cant);
  }, 0);

  return { solicitud, donacion, organizacion, donante, items, entrega, totalUnidades, totalKg };
}

export interface EntregaVista {
  entrega: Entrega;
  solicitudVista: SolicitudVista | null;
  vehiculo: string;
  placa: string;
  encargados: { nombre: string; rol: string; firmo: boolean; telefono: string | null }[];
  incidencias: { id: number; tipo: string; descripcion: string; estado: string }[];
  calificacion: Calificacion | undefined;
}

export function getEntregaVista(db: Database, entregaId: number): EntregaVista | null {
  const entrega = getEntrega(db, entregaId);
  if (!entrega) return null;
  const solicitudVista = getSolicitudVista(db, entrega.solicitud_id);
  const vehiculo = getVehiculo(db, entrega.vehiculo_id);
  const encargados = db.entregaEncargado
    .filter((ee) => ee.entrega_id === entregaId)
    .map((ee) => {
      const enc = db.encargados.find((e) => e.id === ee.encargado_id);
      return {
        nombre: enc ? `${enc.nombres} ${enc.apellidos}` : 'Encargado',
        rol: ee.rol_operativo,
        firmo: ee.firmo_entrega === 1,
        telefono: enc?.telefono ?? null,
      };
    });
  const incidencias = db.incidencias
    .filter((i) => i.entrega_id === entregaId)
    .map((i) => ({
      id: i.id,
      tipo: getTipoIncidencia(db, i.tipo_incidencia_id),
      descripcion: i.descripcion,
      estado: i.estado,
    }));
  const calificacion = db.calificaciones.find((c) => c.entrega_id === entregaId);

  return {
    entrega,
    solicitudVista,
    vehiculo: vehiculo ? `${vehiculo.marca_vehiculo} ${vehiculo.modelo_vehiculo}` : 'Sin vehículo',
    placa: vehiculo?.nro_placa ?? '—',
    encargados,
    incidencias,
    calificacion,
  };
}

export function getDonacionesDeDonante(db: Database, donanteId: number) {
  return db.donaciones
    .filter((d) => d.donante_id === donanteId)
    .map((d) => getDonacionVista(db, d.id))
    .filter((v): v is DonacionVista => Boolean(v))
    .sort((a, b) => new Date(b.donacion.fecha_publicacion).getTime() - new Date(a.donacion.fecha_publicacion).getTime());
}

export function getSolicitudesDeDonante(db: Database, donanteId: number) {
  const donacionIds = new Set(db.donaciones.filter((d) => d.donante_id === donanteId).map((d) => d.id));
  return db.solicitudes
    .filter((s) => donacionIds.has(s.donacion_id))
    .map((s) => getSolicitudVista(db, s.id))
    .filter((v): v is SolicitudVista => Boolean(v))
    .sort((a, b) => new Date(b.solicitud.fecha_solicitud).getTime() - new Date(a.solicitud.fecha_solicitud).getTime());
}

export function getSolicitudesDeOrganizacion(db: Database, orgId: number) {
  return db.solicitudes
    .filter((s) => s.organizacion_id === orgId)
    .map((s) => getSolicitudVista(db, s.id))
    .filter((v): v is SolicitudVista => Boolean(v))
    .sort((a, b) => new Date(b.solicitud.fecha_solicitud).getTime() - new Date(a.solicitud.fecha_solicitud).getTime());
}

export function getEntregasDeOrganizacion(db: Database, orgId: number) {
  const solicitudIds = new Set(
    db.solicitudes.filter((s) => s.organizacion_id === orgId).map((s) => s.id),
  );
  return db.entregas
    .filter((e) => solicitudIds.has(e.solicitud_id))
    .map((e) => getEntregaVista(db, e.id))
    .filter((v): v is EntregaVista => Boolean(v))
    .sort((a, b) => new Date(b.entrega.momento_programado).getTime() - new Date(a.entrega.momento_programado).getTime());
}

export function getFlotaDeOrganizacion(db: Database, orgId: number) {
  return {
    vehiculos: db.vehiculos.filter((v) => v.organizacion_id === orgId),
    encargados: db.encargados.filter((e) => e.organizacion_id === orgId),
  };
}

export function getKgDeSolicitud(v: SolicitudVista) {
  return v.totalKg;
}

export interface MetricasAdmin {
  totalUsuarios: number;
  donantes: number;
  organizaciones: number;
  verificadas: number;
  pendientesVerificacion: number;
  donacionesActivas: number;
  kgDisponibles: number;
  solicitudesPendientes: number;
  entregasCompletadas: number;
  entregasEnRuta: number;
  incidenciasAbiertas: number;
  promedioCalificacion: number;
  totalDonaciones: number;
  totalKgHistoricos: number;
}

export function getMetricasAdmin(db: Database): MetricasAdmin {
  const activas = db.donaciones
    .filter((d) => d.estado === 'PUBLICADA' || d.estado === 'RESERVADA')
    .map((d) => getDonacionVista(db, d.id))
    .filter((v): v is DonacionVista => Boolean(v) && (v?.totalDisponible ?? 0) > 0);

  const kgDisponibles = activas.reduce((acc, v) => acc + v.totalKg, 0);
  const totalKgHistoricos = db.detalleDonacion.reduce((acc, d) => acc + (d.peso_kg ?? 0), 0);
  const promedio = db.calificaciones.length
    ? db.calificaciones.reduce((acc, c) => acc + c.puntaje, 0) / db.calificaciones.length
    : 0;

  return {
    totalUsuarios: db.usuarios.length,
    donantes: db.donantes.length,
    organizaciones: db.organizaciones.length,
    verificadas: db.organizaciones.filter((o) => o.estado === 'VERIFICADA').length,
    pendientesVerificacion: db.organizaciones.filter((o) => o.estado === 'PENDIENTE').length,
    donacionesActivas: activas.length,
    kgDisponibles: kgDisponibles,
    solicitudesPendientes: db.solicitudes.filter((s) => s.estado === 'PENDIENTE').length,
    entregasCompletadas: db.entregas.filter((e) => e.situacion_entrega === 'COMPLETADO').length,
    entregasEnRuta: db.entregas.filter((e) => e.situacion_entrega === 'EN_RUTA').length,
    incidenciasAbiertas: db.incidencias.filter((i) => i.estado === 'ABIERTA').length,
    promedioCalificacion: promedio,
    totalDonaciones: db.donaciones.length,
    totalKgHistoricos,
  };
}

// Consulta 1 — stock disponible por detalle de donación
export function getStockDisponible(db: Database) {
  return db.donaciones
    .filter((d) => d.estado === 'PUBLICADA' || d.estado === 'RESERVADA')
    .flatMap((d) => getItemsDisponibles(db, d.id).map((i) => ({ ...i, donacion: d })))
    .filter((i) => i.disponible > 0)
    .sort((a, b) => a.disponible - b.disponible);
}

// Consulta 2 — solicitudes y entregas por organización
export function getResumenOrganizaciones(db: Database) {
  return db.organizaciones
    .map((org) => {
      const solicitudes = db.solicitudes.filter((s) => s.organizacion_id === org.id);
      const aceptadas = solicitudes.filter((s) => s.estado === 'ACEPTADA');
      const completadas = db.entregas.filter(
        (e) => e.situacion_entrega === 'COMPLETADO' && solicitudes.some((s) => s.id === e.solicitud_id),
      );
      return {
        org,
        totalSolicitudes: solicitudes.length,
        aceptadas: aceptadas.length,
        completadas: completadas.length,
      };
    })
    .sort((a, b) => b.completadas - a.completadas || a.org.nombre.localeCompare(b.org.nombre));
}

// Consulta 3 — calificación promedio e incidencias por usuario
export function getReputacionUsuarios(db: Database) {
  return db.usuarios
    .map((u) => {
      const calificaciones = db.calificaciones.filter((c) => c.evaluado_id === u.id);
      const incidencias = db.incidencias.filter((i) => i.usuario_reporta_id === u.id);
      const promedio = calificaciones.length
        ? calificaciones.reduce((acc, c) => acc + c.puntaje, 0) / calificaciones.length
        : null;
      return {
        usuario: u,
        promedio,
        cantidadCalificaciones: calificaciones.length,
        incidencias: incidencias.length,
      };
    })
    .filter((r) => r.cantidadCalificaciones > 0 || r.incidencias > 0)
    .sort((a, b) => (a.promedio ?? 99) - (b.promedio ?? 99));
}

// Consulta 4 — alimentos próximos a vencer y demanda
export function getPorVencer(db: Database) {
  return db.detalleDonacion
    .filter((d) => d.tipo_conservacion === 'POR_CADUCAR')
    .filter((d) => {
      const donacion = getDonacion(db, d.donacion_id);
      const dias = daysUntil(d.fecha_vencimiento);
      // Solo lotes vigentes: evita mostrar vencimientos históricos como alerta.
      return Boolean(
        donacion
        && (donacion.estado === 'PUBLICADA' || donacion.estado === 'RESERVADA')
        && dias !== null
        && dias >= 0,
      );
    })
    .map((detalle) => {
      const donacion = getDonacion(db, detalle.donacion_id);
      const alimento = getAlimento(db, detalle.alimento_id);
      const solicitado = db.detalleSolicitud
        .filter((ds) => ds.detalle_donacion_id === detalle.id)
        .filter((ds) => {
          const s = getSolicitud(db, ds.solicitud_id);
          return s?.estado === 'PENDIENTE' || s?.estado === 'ACEPTADA';
        })
        .reduce((acc, ds) => acc + ds.cantidad, 0);
      return {
        detalle,
        donacion,
        alimento: alimento?.nombre ?? 'Alimento',
        unidad: getUnidad(db, detalle.unidad_id)?.codigo ?? 'UND',
        solicitado,
        disponible: Math.max(0, detalle.cantidad - solicitado),
        dias: daysUntil(detalle.fecha_vencimiento),
        donante: donacion ? getDonante(db, donacion.donante_id)?.nombre ?? '—' : '—',
        distrito: donacion ? getDistrito(db, donacion.distrito_id)?.nombre ?? '—' : '—',
      };
    })
    .sort((a, b) => (a.dias ?? 999) - (b.dias ?? 999));
}

export function getSolicitudItems(db: Database, solicitudId: number) {
  return getSolicitudVista(db, solicitudId);
}
