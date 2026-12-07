export type Rol = 'ADMIN' | 'DONANTE' | 'ORGANIZACION';
export type EstadoUsuario = 'ACTIVO' | 'SUSPENDIDO' | 'INACTIVO';
export type EstadoDonacion = 'BORRADOR' | 'PUBLICADA' | 'RESERVADA' | 'ENTREGADA' | 'CANCELADA' | 'VENCIDA';
export type EstadoSolicitud = 'PENDIENTE' | 'ACEPTADA' | 'RECHAZADA' | 'CANCELADA';
export type EstadoOrganizacion = 'PENDIENTE' | 'VERIFICADA' | 'RECHAZADA' | 'INACTIVA';
export type SituacionEntrega = 'PROGRAMADO' | 'EN_RUTA' | 'COMPLETADO' | 'FALLIDO' | 'CANCELADA';
export type TipoConservacion = 'PREPARADA' | 'POR_CADUCAR';
export type EstadoIncidencia = 'ABIERTA' | 'EN_REVISION' | 'RESUELTA';

export interface Distrito {
  id: number;
  nombre: string;
  ubigeo: string;
  provincia: string;
  departamento: string;
}

export interface Catalogo {
  id: number;
  nombre: string;
}

export interface TipoDocumento {
  id: number;
  nombre: string;
}

export interface Unidad {
  id: number;
  codigo: string;
  nombre: string;
}

export interface Alimento {
  id: number;
  categoria_id: number;
  nombre: string;
  refrigeracion: number;
}

export interface Usuario {
  id: number;
  correo: string;
  password_hash: string;
  rol: Rol;
  estado: EstadoUsuario;
  fecha_registro: string;
}

export interface Donante {
  id: number;
  usuario_id: number;
  tipo_donante_id: number;
  tipo_documento_id: number;
  nro_documento: string;
  nombre: string;
  razon_social: string | null;
  distrito_id: number;
  direccion: string;
  referencia_ubicacion: string | null;
  latitud: number | null;
  longitud: number | null;
  telefono: string | null;
  horario_atencion: string | null;
  estado: EstadoUsuario;
}

export interface Organizacion {
  id: number;
  usuario_id: number;
  tipo_organizacion_id: number;
  ruc: string | null;
  razon_social: string | null;
  nombre: string;
  distrito_id: number;
  direccion: string;
  referencia_ubicacion: string | null;
  latitud: number | null;
  longitud: number | null;
  telefono: string | null;
  capacidad_diaria_kg: number | null;
  estado: EstadoOrganizacion;
}

export interface Donacion {
  id: number;
  donante_id: number;
  detalle: string | null;
  distrito_id: number;
  direccion_recojo: string;
  latitud: number | null;
  longitud: number | null;
  estado: EstadoDonacion;
  fecha_publicacion: string;
  fecha_actualizacion: string;
}

export interface DetalleDonacion {
  id: number;
  donacion_id: number;
  alimento_id: number;
  unidad_id: number;
  tipo_conservacion: TipoConservacion;
  cantidad: number;
  peso_kg: number | null;
  fecha_vencimiento: string | null;
  observacion: string | null;
  hora_limite_recojo: string | null;
}

export interface Solicitud {
  id: number;
  donacion_id: number;
  organizacion_id: number;
  fecha_solicitud: string;
  fecha_respuesta: string | null;
  fecha_actualizacion: string;
  estado: EstadoSolicitud;
}

export interface DetalleSolicitud {
  id: number;
  solicitud_id: number;
  donacion_id: number;
  detalle_donacion_id: number;
  cantidad: number;
}

export interface Vehiculo {
  id: number;
  organizacion_id: number;
  tipo_vehiculo_id: number;
  nro_placa: string;
  marca_vehiculo: string | null;
  modelo_vehiculo: string | null;
  capacidad_carga_kg: number | null;
}

export interface Encargado {
  id: number;
  organizacion_id: number;
  tipo_documento_id: number;
  nro_documento: string;
  nombres: string;
  apellidos: string;
  telefono: string | null;
}

export interface Entrega {
  id: number;
  solicitud_id: number;
  vehiculo_id: number | null;
  situacion_entrega: SituacionEntrega;
  momento_programado: string;
  momento_salida: string | null;
  momento_llegada: string | null;
  latitud: number | null;
  longitud: number | null;
  evidencia_fotografica_url: string | null;
  observaciones: string | null;
  fecha_actualizacion: string;
}

export interface EntregaEncargado {
  entrega_id: number;
  encargado_id: number;
  rol_operativo: 'RESPONSABLE' | 'CHOFER' | 'AYUDANTE';
  firmo_entrega: number;
}

export interface Incidencia {
  id: number;
  entrega_id: number;
  usuario_reporta_id: number;
  tipo_incidencia_id: number;
  descripcion: string;
  estado: EstadoIncidencia;
  fecha_reporte: string;
}

export interface Calificacion {
  id: number;
  entrega_id: number;
  evaluador_id: number;
  evaluado_id: number;
  puntaje: number;
  comentario: string | null;
  fecha: string;
}

export interface Database {
  meta: { nombre: string; generado: string; fuente: string };
  distritos: Distrito[];
  tipoDonante: Catalogo[];
  tipoOrganizacion: Catalogo[];
  tipoAlimento: Catalogo[];
  tipoIncidencia: Catalogo[];
  tipoDocumento: TipoDocumento[];
  tipoVehiculo: Catalogo[];
  unidades: Unidad[];
  alimentos: Alimento[];
  usuarios: Usuario[];
  donantes: Donante[];
  organizaciones: Organizacion[];
  donaciones: Donacion[];
  detalleDonacion: DetalleDonacion[];
  solicitudes: Solicitud[];
  detalleSolicitud: DetalleSolicitud[];
  vehiculos: Vehiculo[];
  encargados: Encargado[];
  entregas: Entrega[];
  entregaEncargado: EntregaEncargado[];
  incidencias: Incidencia[];
  calificaciones: Calificacion[];
}
