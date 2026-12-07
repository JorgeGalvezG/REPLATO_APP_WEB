const dateFmt = new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: 'short', year: 'numeric' });
const shortFmt = new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: 'short' });
const timeFmt = new Intl.DateTimeFormat('es-PE', { hour: '2-digit', minute: '2-digit' });
const longFmt = new Intl.DateTimeFormat('es-PE', {
  weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit',
});

/**
 * Las fechas de vencimiento llegan como "YYYY-MM-DD" (sin hora). `new Date`
 * las interpreta como UTC, lo que en Lima (UTC-5) mostraba el día anterior.
 * Las tratamos como fecha local para que se vea el mismo día registrado.
 */
export function parseFecha(value?: string | null): Date | null {
  if (!value) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [year, month, day] = value.split('-').map(Number);
    return new Date(year, month - 1, day);
  }
  return new Date(value);
}

export const fmtDate = (iso?: string | null) => {
  const date = parseFecha(iso);
  return date ? dateFmt.format(date) : '—';
};
export const fmtShort = (iso?: string | null) => {
  const date = parseFecha(iso);
  return date ? shortFmt.format(date) : '—';
};
export const fmtTime = (iso?: string | null) => {
  const date = parseFecha(iso);
  return date ? timeFmt.format(date) : '—';
};
export const fmtLong = (iso?: string | null) => {
  const date = parseFecha(iso);
  return date ? longFmt.format(date) : '—';
};

export function fmtNumber(value: number, decimals = 0) {
  return new Intl.NumberFormat('es-PE', {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function fmtQty(value: number) {
  return fmtNumber(value, Number.isInteger(value) ? 0 : 2);
}

export function fmtRelative(iso: string) {
  const diff = new Date(iso).getTime() - Date.now();
  const abs = Math.abs(diff);
  const minute = 60_000;
  const hour = 60 * minute;
  const day = 24 * hour;
  const future = diff > 0;

  if (abs < minute) return 'ahora mismo';
  if (abs < hour) {
    const value = Math.round(abs / minute);
    return future ? `en ${value} min` : `hace ${value} min`;
  }
  if (abs < day) {
    const value = Math.round(abs / hour);
    return future ? `en ${value} h` : `hace ${value} h`;
  }
  if (abs < 30 * day) {
    const value = Math.round(abs / day);
    return future ? `en ${value} ${value === 1 ? 'día' : 'días'}` : `hace ${value} ${value === 1 ? 'día' : 'días'}`;
  }
  return fmtDate(iso);
}

export function daysUntil(dateStr?: string | null) {
  const target = parseFecha(dateStr);
  if (!target) return null;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const targetDay = new Date(target.getFullYear(), target.getMonth(), target.getDate());
  return Math.round((targetDay.getTime() - today.getTime()) / 86_400_000);
}

export const initials = (text: string) =>
  text
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');

export const titleCase = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();

export const DONATION_STATUS: Record<string, { label: string; tone: string }> = {
  BORRADOR: { label: 'Borrador', tone: 'neutral' },
  PUBLICADA: { label: 'Publicada', tone: 'green' },
  RESERVADA: { label: 'Reservada', tone: 'amber' },
  ENTREGADA: { label: 'Entregada', tone: 'blue' },
  CANCELADA: { label: 'Cancelada', tone: 'red' },
  VENCIDA: { label: 'Vencida', tone: 'red' },
};

export const SOLICITUD_STATUS: Record<string, { label: string; tone: string }> = {
  PENDIENTE: { label: 'Pendiente', tone: 'amber' },
  ACEPTADA: { label: 'Aceptada', tone: 'green' },
  RECHAZADA: { label: 'Rechazada', tone: 'red' },
  CANCELADA: { label: 'Cancelada', tone: 'neutral' },
};

export const ENTREGA_STATUS: Record<string, { label: string; tone: string }> = {
  PROGRAMADO: { label: 'Programado', tone: 'amber' },
  EN_RUTA: { label: 'En ruta', tone: 'blue' },
  COMPLETADO: { label: 'Completado', tone: 'green' },
  FALLIDO: { label: 'Fallido', tone: 'red' },
  CANCELADA: { label: 'Cancelada', tone: 'neutral' },
};

export const ORG_STATUS: Record<string, { label: string; tone: string }> = {
  PENDIENTE: { label: 'Pendiente', tone: 'amber' },
  VERIFICADA: { label: 'Verificada', tone: 'green' },
  RECHAZADA: { label: 'Rechazada', tone: 'red' },
  INACTIVA: { label: 'Inactiva', tone: 'neutral' },
};

export const INCIDENCIA_STATUS: Record<string, { label: string; tone: string }> = {
  ABIERTA: { label: 'Abierta', tone: 'red' },
  EN_REVISION: { label: 'En revisión', tone: 'amber' },
  RESUELTA: { label: 'Resuelta', tone: 'green' },
};

export const CONSERVACION_LABEL: Record<string, string> = {
  PREPARADA: 'Preparada',
  POR_CADUCAR: 'Próxima a vencer',
};

// Fotografía real por categoría (Unsplash). Se usa un degradado si no carga.
const CATEGORY_IMAGES: Record<string, string[]> = {
  'Tubérculos y Hortalizas': [
    'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=900&q=80',
  ],
  'Frutas Frescas': [
    'https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1519996529931-28324d5a630e?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?auto=format&fit=crop&w=900&q=80',
  ],
  'Lácteos y Huevos': [
    'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?auto=format&fit=crop&w=900&q=80',
  ],
  'Panadería y Pastelería': [
    'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=80',
  ],
  'Carnes, Aves y Pescados': [
    'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1587593810167-a84920ea0781?auto=format&fit=crop&w=900&q=80',
  ],
  'Menestras, Arroz y Cereales': [
    'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=900&q=80',
  ],
  'Abarrotes y Conservas': [
    'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1584473457493-17c4c24290c8?auto=format&fit=crop&w=900&q=80',
  ],
  'Comidas Preparadas': [
    'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=80',
  ],
  'Bebidas y Jugos': [
    'https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1497534446932-c925b458314e?auto=format&fit=crop&w=900&q=80',
  ],
};

export function categoryImage(category?: string, seed = 0) {
  if (!category) return CATEGORY_IMAGES['Tubérculos y Hortalizas'][0];
  const list = CATEGORY_IMAGES[category] ?? CATEGORY_IMAGES['Tubérculos y Hortalizas'];
  return list[seed % list.length];
}

export const HERO_IMAGE =
  'https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=1600&q=80';
export const HANDS_IMAGE =
  'https://images.unsplash.com/photo-1488459716781-31db52582fe9?auto=format&fit=crop&w=1400&q=80';
export const VOLUNTEER_IMAGE =
  'https://images.unsplash.com/photo-1593113646773-028c64a8f1b8?auto=format&fit=crop&w=1200&q=80';
