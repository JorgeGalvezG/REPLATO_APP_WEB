import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import seedJson from '../data/seed.json';
import type {
  Database, EstadoOrganizacion, EstadoSolicitud, SituacionEntrega, TipoConservacion, Usuario,
} from '../types';

const DB_KEY = 'replato.db.v1';
const SESSION_KEY = 'replato.session.v1';

const seed = seedJson as unknown as Database;
const cloneSeed = (): Database => structuredClone(seed);

function readDb(): Database {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Database;
      if (parsed?.meta?.nombre === 'Replato' && Array.isArray(parsed.donaciones)) return parsed;
    }
  } catch {
    /* almacenamiento corrupto: se re-siembra */
  }
  return cloneSeed();
}

function readSession(): number | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { usuarioId?: number };
    return typeof parsed.usuarioId === 'number' ? parsed.usuarioId : null;
  } catch {
    return null;
  }
}

const nextId = (list: { id: number }[]) => (list.length ? Math.max(...list.map((x) => x.id)) + 1 : 1);

export interface NuevaDonacionItem {
  alimento_id: number;
  unidad_id: number;
  tipo_conservacion: TipoConservacion;
  cantidad: number;
  peso_kg: number | null;
  fecha_vencimiento: string | null;
  observacion: string | null;
}

export interface NuevaDonacion {
  distrito_id: number;
  direccion_recojo: string;
  detalle: string;
  latitud?: number | null;
  longitud?: number | null;
  items: NuevaDonacionItem[];
}

interface StoreValue {
  db: Database;
  session: Usuario | null;
  login: (usuarioId: number) => void;
  logout: () => void;
  createDonation: (input: NuevaDonacion) => number;
  createSolicitud: (donacionId: number, cantidades: Record<number, number>) => { ok: boolean; error?: string; id?: number };
  responderSolicitud: (solicitudId: number, estado: Extract<EstadoSolicitud, 'ACEPTADA' | 'RECHAZADA'>) => void;
  cancelarSolicitud: (solicitudId: number) => void;
  programarEntrega: (solicitudId: number, vehiculoId: number, momento: string, encargadoId?: number) => { ok: boolean; error?: string };
  actualizarEntrega: (entregaId: number, situacion: SituacionEntrega) => void;
  crearIncidencia: (entregaId: number, tipoId: number, descripcion: string) => void;
  crearCalificacion: (entregaId: number, puntaje: number, comentario: string) => { ok: boolean; error?: string };
  actualizarEstadoOrganizacion: (orgId: number, estado: EstadoOrganizacion) => void;
  resetDemo: () => void;
}

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<Database>(() => readDb());
  const [sessionId, setSessionId] = useState<number | null>(() => readSession());

  useEffect(() => {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  }, [db]);

  useEffect(() => {
    if (sessionId === null) localStorage.removeItem(SESSION_KEY);
    else localStorage.setItem(SESSION_KEY, JSON.stringify({ usuarioId: sessionId }));
  }, [sessionId]);

  const session = useMemo(
    () => db.usuarios.find((u) => u.id === sessionId) ?? null,
    [db.usuarios, sessionId],
  );

  const login = useCallback((usuarioId: number) => setSessionId(usuarioId), []);
  const logout = useCallback(() => setSessionId(null), []);

  const createDonation = useCallback((input: NuevaDonacion) => {
    const usuario = db.usuarios.find((u) => u.id === sessionId);
    const donante = usuario ? db.donantes.find((d) => d.usuario_id === usuario.id) : undefined;
    if (!donante) return 0;
    const id = nextId(db.donaciones);
    const now = new Date().toISOString();
    const newDonation = {
      id,
      donante_id: donante.id,
      detalle: input.detalle || null,
      distrito_id: input.distrito_id,
      direccion_recojo: input.direccion_recojo,
      latitud: input.latitud ?? null,
      longitud: input.longitud ?? null,
      estado: 'PUBLICADA' as const,
      fecha_publicacion: now,
      fecha_actualizacion: now,
    };
    let detalleId = nextId(db.detalleDonacion);
    const nuevosDetalles = input.items.map((item) => ({
      id: detalleId++,
      donacion_id: id,
      alimento_id: item.alimento_id,
      unidad_id: item.unidad_id,
      tipo_conservacion: item.tipo_conservacion,
      cantidad: item.cantidad,
      peso_kg: item.peso_kg,
      fecha_vencimiento: item.fecha_vencimiento,
      observacion: item.observacion,
      hora_limite_recojo: new Date(Date.now() + 24 * 3600 * 1000).toISOString(),
    }));
    setDb((prev) => ({
      ...prev,
      donaciones: [newDonation, ...prev.donaciones],
      detalleDonacion: [...prev.detalleDonacion, ...nuevosDetalles],
    }));
    return id;
  }, [db, sessionId]);

  const createSolicitud = useCallback((donacionId: number, cantidades: Record<number, number>) => {
    const usuario = db.usuarios.find((u) => u.id === sessionId);
    const org = usuario ? db.organizaciones.find((o) => o.usuario_id === usuario.id) : undefined;
    if (!org) return { ok: false, error: 'Debes ingresar como organización para solicitar alimentos.' };
    if (org.estado !== 'VERIFICADA') {
      return { ok: false, error: 'Tu organización debe estar verificada para solicitar donaciones.' };
    }
    const donacion = db.donaciones.find((d) => d.id === donacionId);
    if (!donacion) return { ok: false, error: 'La donación ya no existe.' };

    const seleccion = Object.entries(cantidades)
      .map(([k, v]) => ({ detalleId: Number(k), cantidad: v }))
      .filter((x) => x.cantidad > 0);
    if (!seleccion.length) return { ok: false, error: 'Selecciona al menos un alimento.' };

    const vigentes = new Set(
      db.solicitudes.filter((s) => s.estado === 'PENDIENTE' || s.estado === 'ACEPTADA').map((s) => s.id),
    );
    for (const item of seleccion) {
      const detalle = db.detalleDonacion.find((d) => d.id === item.detalleId && d.donacion_id === donacionId);
      if (!detalle) return { ok: false, error: 'Uno de los alimentos ya no pertenece a esta donación.' };
      const reservado = db.detalleSolicitud
        .filter((ds) => ds.detalle_donacion_id === item.detalleId && vigentes.has(ds.solicitud_id))
        .reduce((acc, ds) => acc + ds.cantidad, 0);
      if (item.cantidad > detalle.cantidad - reservado + 1e-9) {
        return { ok: false, error: 'La cantidad solicitada supera el stock disponible.' };
      }
    }

    const id = nextId(db.solicitudes);
    const now = new Date().toISOString();
    const nueva = {
      id,
      donacion_id: donacionId,
      organizacion_id: org.id,
      fecha_solicitud: now,
      fecha_respuesta: null,
      fecha_actualizacion: now,
      estado: 'PENDIENTE' as const,
    };
    let dsId = nextId(db.detalleSolicitud);
    const nuevosDetalles = seleccion.map((item) => ({
      id: dsId++,
      solicitud_id: id,
      donacion_id: donacionId,
      detalle_donacion_id: item.detalleId,
      cantidad: item.cantidad,
    }));
    setDb((prev) => ({
      ...prev,
      solicitudes: [nueva, ...prev.solicitudes],
      detalleSolicitud: [...prev.detalleSolicitud, ...nuevosDetalles],
    }));
    return { ok: true, id };
  }, [db, sessionId]);

  const responderSolicitud = useCallback(
    (solicitudId: number, estado: Extract<EstadoSolicitud, 'ACEPTADA' | 'RECHAZADA'>) => {
      setDb((prev) => {
        const solicitud = prev.solicitudes.find((s) => s.id === solicitudId);
        if (!solicitud) return prev;
        const now = new Date().toISOString();
        const solicitudes = prev.solicitudes.map((s) =>
          s.id === solicitudId ? { ...s, estado, fecha_respuesta: now, fecha_actualizacion: now } : s,
        );
        let donaciones = prev.donaciones;
        if (estado === 'ACEPTADA') {
          donaciones = prev.donaciones.map((d) =>
            d.id === solicitud.donacion_id && d.estado === 'PUBLICADA'
              ? { ...d, estado: 'RESERVADA' as const, fecha_actualizacion: now }
              : d,
          );
        }
        return { ...prev, solicitudes, donaciones };
      });
    },
    [],
  );

  const cancelarSolicitud = useCallback((solicitudId: number) => {
    setDb((prev) => {
      const now = new Date().toISOString();
      return {
        ...prev,
        solicitudes: prev.solicitudes.map((s) =>
          s.id === solicitudId && (s.estado === 'PENDIENTE' || s.estado === 'ACEPTADA')
            ? { ...s, estado: 'CANCELADA', fecha_actualizacion: now }
            : s,
        ),
      };
    });
  }, []);

  const programarEntrega = useCallback(
    (solicitudId: number, vehiculoId: number, momento: string, encargadoId?: number) => {
      const solicitud = db.solicitudes.find((s) => s.id === solicitudId);
      if (!solicitud || solicitud.estado !== 'ACEPTADA') {
        return { ok: false, error: 'Solo las solicitudes aceptadas pueden programar una entrega.' };
      }
      const activa = db.entregas.find(
        (e) => e.solicitud_id === solicitudId && e.situacion_entrega !== 'FALLIDO' && e.situacion_entrega !== 'CANCELADA',
      );
      if (activa) return { ok: false, error: 'Esta solicitud ya tiene una entrega activa.' };
      const id = nextId(db.entregas);
      const now = new Date().toISOString();
      const entrega = {
        id,
        solicitud_id: solicitudId,
        vehiculo_id: vehiculoId,
        situacion_entrega: 'PROGRAMADO' as const,
        momento_programado: momento,
        momento_salida: null,
        momento_llegada: null,
        latitud: null,
        longitud: null,
        evidencia_fotografica_url: null,
        observaciones: 'Entrega programada desde el panel de la organización',
        fecha_actualizacion: now,
      };
      const asignaciones = encargadoId
        ? [{ entrega_id: id, encargado_id: encargadoId, rol_operativo: 'RESPONSABLE' as const, firmo_entrega: 0 }]
        : [];
      setDb((prev) => ({
        ...prev,
        entregas: [entrega, ...prev.entregas],
        entregaEncargado: [...prev.entregaEncargado, ...asignaciones],
      }));
      return { ok: true };
    },
    [db],
  );

  const actualizarEntrega = useCallback((entregaId: number, situacion: SituacionEntrega) => {
    setDb((prev) => {
      const entrega = prev.entregas.find((e) => e.id === entregaId);
      if (!entrega) return prev;
      const now = new Date().toISOString();
      const momento_salida = situacion === 'EN_RUTA'
        ? entrega.momento_salida ?? now
        : situacion === 'COMPLETADO'
          ? entrega.momento_salida ?? now
          : entrega.momento_salida;
      const momento_llegada = situacion === 'COMPLETADO' ? entrega.momento_llegada ?? now : entrega.momento_llegada;
      const entregas = prev.entregas.map((e) =>
        e.id === entregaId
          ? { ...e, situacion_entrega: situacion, momento_salida, momento_llegada, fecha_actualizacion: now }
          : e,
      );
      let donaciones = prev.donaciones;
      if (situacion === 'COMPLETADO') {
        const solicitud = prev.solicitudes.find((s) => s.id === entrega.solicitud_id);
        if (solicitud) {
          donaciones = prev.donaciones.map((d) =>
            d.id === solicitud.donacion_id ? { ...d, estado: 'ENTREGADA' as const, fecha_actualizacion: now } : d,
          );
        }
      }
      const entregaEncargado = situacion === 'COMPLETADO'
        ? prev.entregaEncargado.map((ee) =>
            ee.entrega_id === entregaId && ee.rol_operativo === 'RESPONSABLE' ? { ...ee, firmo_entrega: 1 } : ee,
          )
        : prev.entregaEncargado;
      return { ...prev, entregas, donaciones, entregaEncargado };
    });
  }, []);

  const crearIncidencia = useCallback((entregaId: number, tipoId: number, descripcion: string) => {
    setDb((prev) => {
      if (!sessionId) return prev;
      const id = nextId(prev.incidencias);
      return {
        ...prev,
        incidencias: [
          {
            id,
            entrega_id: entregaId,
            usuario_reporta_id: sessionId,
            tipo_incidencia_id: tipoId,
            descripcion,
            estado: 'ABIERTA' as const,
            fecha_reporte: new Date().toISOString(),
          },
          ...prev.incidencias,
        ],
      };
    });
  }, [sessionId]);

  const crearCalificacion = useCallback((entregaId: number, puntaje: number, comentario: string) => {
    const usuario = db.usuarios.find((u) => u.id === sessionId);
    if (!usuario) return { ok: false, error: 'Inicia sesión para calificar.' };
    const entrega = db.entregas.find((e) => e.id === entregaId);
    const solicitud = entrega ? db.solicitudes.find((s) => s.id === entrega.solicitud_id) : undefined;
    const donacion = solicitud ? db.donaciones.find((d) => d.id === solicitud.donacion_id) : undefined;
    const donante = donacion ? db.donantes.find((d) => d.id === donacion.donante_id) : undefined;
    if (!entrega || !donante || !solicitud) return { ok: false, error: 'No se pudo registrar la calificación.' };
    const evaluadoId = usuario.rol === 'ORGANIZACION'
      ? donante.usuario_id
      : db.organizaciones.find((o) => o.id === solicitud.organizacion_id)?.usuario_id;
    if (!evaluadoId || evaluadoId === usuario.id) return { ok: false, error: 'No se pudo registrar la calificación.' };
    const duplicada = db.calificaciones.some(
      (c) => c.entrega_id === entregaId && c.evaluador_id === usuario.id && c.evaluado_id === evaluadoId,
    );
    if (duplicada) return { ok: false, error: 'Ya registraste una calificación para esta entrega.' };

    const id = nextId(db.calificaciones);
    setDb((prev) => ({
      ...prev,
      calificaciones: [
        ...prev.calificaciones,
        {
          id,
          entrega_id: entregaId,
          evaluador_id: usuario.id,
          evaluado_id: evaluadoId,
          puntaje,
          comentario: comentario || null,
          fecha: new Date().toISOString(),
        },
      ],
    }));
    return { ok: true };
  }, [db, sessionId]);

  const actualizarEstadoOrganizacion = useCallback((orgId: number, estado: EstadoOrganizacion) => {
    setDb((prev) => ({
      ...prev,
      organizaciones: prev.organizaciones.map((o) => (o.id === orgId ? { ...o, estado } : o)),
    }));
  }, []);

  const resetDemo = useCallback(() => {
    setDb(cloneSeed());
    setSessionId(null);
    localStorage.removeItem(DB_KEY);
    localStorage.removeItem(SESSION_KEY);
  }, []);

  const value = useMemo<StoreValue>(
    () => ({
      db,
      session,
      login,
      logout,
      createDonation,
      createSolicitud,
      responderSolicitud,
      cancelarSolicitud,
      programarEntrega,
      actualizarEntrega,
      crearIncidencia,
      crearCalificacion,
      actualizarEstadoOrganizacion,
      resetDemo,
    }),
    [
      db, session, login, logout, createDonation, createSolicitud, responderSolicitud,
      cancelarSolicitud, programarEntrega, actualizarEntrega, crearIncidencia,
      crearCalificacion, actualizarEstadoOrganizacion, resetDemo,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const value = useContext(StoreContext);
  if (!value) throw new Error('useStore debe usarse dentro de StoreProvider');
  return value;
}
