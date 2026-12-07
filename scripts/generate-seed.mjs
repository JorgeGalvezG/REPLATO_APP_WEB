// Genera src/data/seed.json replicando la lógica determinista de Llenado_Replato.sql
// (Oracle). Las fechas activas se reajustan alrededor de "hoy" para que la demo
// se sienta viva; la estructura y las fórmulas del script se conservan.
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(__dirname, '../src/data/seed.json');

const NOW = new Date();
const HOUR = 3600 * 1000;
const DAY = 24 * HOUR;

const pad = (n, len = 2) => String(n).padStart(len, '0');
const round = (n, d = 3) => Math.round(n * 10 ** d) / 10 ** d;
const addHours = (d, h) => new Date(d.getTime() + h * HOUR);
const addDays = (d, days) => new Date(d.getTime() + days * DAY);
const iso = (d) => d.toISOString();
const dateOnly = (d) => d.toISOString().slice(0, 10);
const midnight = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

const DISTRITOS = [
  'Lima Cercado', 'Ancón', 'Ate', 'Barranco', 'Breña', 'Carabayllo', 'Chaclacayo',
  'Chorrillos', 'Cieneguilla', 'Comas', 'El Agustino', 'Independencia', 'Jesús María',
  'La Molina', 'La Victoria', 'Lince', 'Los Olivos', 'Lurigancho', 'Lurín',
  'Magdalena del Mar', 'Miraflores', 'Pachacámac', 'Pucusana', 'Pueblo Libre',
  'Puente Piedra', 'Rímac', 'San Borja', 'San Isidro', 'San Juan de Lurigancho',
  'San Juan de Miraflores', 'San Luis', 'San Martín de Porres',
];

const TIPO_DONANTE = [
  'Supermercado', 'Minimarket', 'Restaurante', 'Panadería y Pastelería',
  'Productor Agrícola', 'Mercado Mayorista', 'Industria Alimentaria',
  'Distribuidora de Alimentos', 'Catering y Eventos', 'Persona Natural',
];

const TIPO_ORGANIZACION = [
  'Comedor Popular', 'Olla Común', 'Albergue Infantil', 'Casa de Reposo',
  'Parroquia Solidaria', 'Banco de Alimentos Local', 'Asociación Vecinal',
  'Refugio Temporal',
];

const TIPO_ALIMENTO = [
  'Tubérculos y Hortalizas', 'Frutas Frescas', 'Lácteos y Huevos',
  'Panadería y Pastelería', 'Carnes, Aves y Pescados',
  'Menestras, Arroz y Cereales', 'Abarrotes y Conservas',
  'Comidas Preparadas', 'Bebidas y Jugos',
];

const TIPO_INCIDENCIA = [
  'Demora en el punto de recojo', 'Cadena de frío comprometida',
  'Cantidad menor a la publicada', 'Dirección o contacto inubicable',
  'Empaque dañado durante traslado', 'Producto próximo a vencer sin aviso',
  'Falla mecánica del vehículo', 'Reprogramación por tráfico intenso',
];

const ALIMENTOS = [
  ['Tubérculos y Hortalizas', 'Papa Yungay', 0],
  ['Tubérculos y Hortalizas', 'Papa Canchan', 0],
  ['Tubérculos y Hortalizas', 'Camote Amarillo', 0],
  ['Tubérculos y Hortalizas', 'Tomate Italiano', 0],
  ['Tubérculos y Hortalizas', 'Zanahoria', 0],
  ['Tubérculos y Hortalizas', 'Cebolla Roja', 0],
  ['Tubérculos y Hortalizas', 'Zapallo Macre', 0],
  ['Tubérculos y Hortalizas', 'Lechuga Americana', 1],
  ['Tubérculos y Hortalizas', 'Brócoli Fresco', 1],
  ['Frutas Frescas', 'Plátano de Seda', 0],
  ['Frutas Frescas', 'Manzana Delicia', 0],
  ['Frutas Frescas', 'Naranja de Jugo', 0],
  ['Frutas Frescas', 'Mandarina', 0],
  ['Frutas Frescas', 'Papaya', 0],
  ['Frutas Frescas', 'Piña Golden', 0],
  ['Lácteos y Huevos', 'Leche Fresca Entera', 1],
  ['Lácteos y Huevos', 'Leche Evaporada', 0],
  ['Lácteos y Huevos', 'Queso Fresco', 1],
  ['Lácteos y Huevos', 'Yogurt Natural', 1],
  ['Lácteos y Huevos', 'Huevos Pardos', 0],
  ['Panadería y Pastelería', 'Pan Francés', 0],
  ['Panadería y Pastelería', 'Pan de Molde Integral', 0],
  ['Panadería y Pastelería', 'Pan Ciabatta', 0],
  ['Panadería y Pastelería', 'Bizcocho de Vainilla', 0],
  ['Carnes, Aves y Pescados', 'Pollo Entero Fresco', 1],
  ['Carnes, Aves y Pescados', 'Pechuga de Pollo', 1],
  ['Carnes, Aves y Pescados', 'Filete de Bonito', 1],
  ['Carnes, Aves y Pescados', 'Carne Molida de Res', 1],
  ['Menestras, Arroz y Cereales', 'Arroz Superior', 0],
  ['Menestras, Arroz y Cereales', 'Lenteja Bebé', 0],
  ['Menestras, Arroz y Cereales', 'Frijol Canario', 0],
  ['Menestras, Arroz y Cereales', 'Avena en Hojuelas', 0],
  ['Menestras, Arroz y Cereales', 'Fideos Tallarín', 0],
  ['Abarrotes y Conservas', 'Conserva de Atún', 0],
  ['Abarrotes y Conservas', 'Aceite Vegetal', 0],
  ['Abarrotes y Conservas', 'Azúcar Rubia', 0],
  ['Comidas Preparadas', 'Menú del Día (Arroz con Pollo)', 1],
  ['Comidas Preparadas', 'Guiso de Lentejas con Arroz', 1],
  ['Comidas Preparadas', 'Sopa Criolla', 1],
  ['Bebidas y Jugos', 'Refresco de Maracuyá', 1],
  ['Bebidas y Jugos', 'Chicha Morada Natural', 1],
];

const UNIDADES = [
  ['KG', 'Kilogramo'], ['UND', 'Unidad'], ['LT', 'Litro'],
  ['PORC', 'Porción'], ['CJ', 'Caja'],
];

const TIPO_VEHICULO = ['Moto', 'Auto', 'Camioneta', 'Camión'];

const DONANTE_NOMBRES = [
  'Supermercados El Trébol', 'Panadería San Martín', 'Restaurante La Casona',
  'Agrícola Valle Verde', 'Minimarket Don Pepe', 'Frutería Santa Rosa',
  'Distribuidora Los Andes', 'Pastelería Dulce Hogar', 'Mercado Productores Sur',
  'Avícola San Fernando Norte', 'Restaurante Sabor Criollo', 'Almacenes Lima Centro',
  'Panificadora La Espiga', 'Huerto Orgánico Pachacámac', 'Bodega Mayorista El Sol',
  'Catering Sabores del Perú', 'Supermercado La Canasta', 'Lácteos del Valle',
  'Comercializadora Santa Anita', 'Restaurante El Buen Gusto', 'Panadería La Baguette',
  'Agrícola Lurín Fresco', 'Minimarket La Esquina', 'Distribuidora Pacífico',
  'Restaurante Mar y Tierra', 'Pastelería Finas Delicias', 'Mercado Central Abastos',
  'Avícola La Granja', 'Frutas y Verduras Selectas', 'Catering Ejecutivo Lima',
  'Supermercado Económico', 'Panadería Artesanal Miraflores', 'Agroindustrias Costeñas',
  'Restaurante El Fogón', 'Minimarket San Borja', 'Distribuidora Nutrir',
  'Alimentos Frescos del Sur',
];

const ORG_NOMBRES = [
  'Comedor Popular Virgen del Carmen', 'Olla Común Semillas de Esperanza',
  'Albergue Infantil Rayito de Sol', 'Casa de Reposo Remanso de Paz',
  'Parroquia Solidaria San José', 'Banco Comunitario Norte Chico',
  'Asociación Vecinal Vista Alegre', 'Comedor Popular Luz y Vida',
  'Olla Común Manos Unidas', 'Refugio Temporal Hogar Seguro',
  'Albergue Infantil Nuevo Amanecer', 'Casa de Reposo Jardines del Sur',
  'Comedor Popular Corazón de Jesús', 'Olla Común El Progreso',
  'Parroquia Solidaria Santa Clara', 'Asociación Vecinal Los Laureles',
  'Comedor Popular Unión Fraternal', 'Olla Común Lazos Solidarios',
  'Albergue Infantil Sembrando Futuro', 'Casa de Reposo Otoño Feliz',
  'Banco Comunitario Villa del Sur', 'Comedor Popular Estrella de Belén',
  'Olla Común La Cantuta', 'Refugio Temporal Puerta Abierta',
  'Comedor Popular Santa Isabel', 'Olla Común Cumbres de Lima',
  'Parroquia Solidaria Cristo Rey', 'Asociación Vecinal El Mirador',
  'Comedor Popular Solidaridad Total', 'Olla Común Alto Perú',
  'Albergue Infantil Paso a Paso', 'Casa de Reposo Hogar Dorado',
  'Comedor Popular San Francisco', 'Olla Común Brisas del Valle',
  'Banco Comunitario Lima Este', 'Comedor Popular Flor de Amancaes',
  'Olla Común Nueva Generación', 'Refugio Temporal Casa de Todos',
];

const CALLES_DON = [
  'Av. Javier Prado Este', 'Av. Arequipa', 'Av. Brasil', 'Av. Universitaria',
  'Jr. de la Unión', 'Av. Benavides', 'Av. La Marina', 'Av. Aviación',
  'Av. Los Próceres', 'Av. Tupac Amaru', 'Av. Angamos Este', 'Av. Colonial',
];

const CALLES_ORG = [
  'Jr. Solidaridad', 'Av. Pachacútec', 'Av. Canto Grande',
  'Av. Próceres de la Independencia', 'Jr. Amazonas', 'Av. Gerardo Unger',
  'Av. Separadora Industrial', 'Jr. Huallaga', 'Av. Defensores del Morro',
  'Jr. Ancash', 'Av. Abancay', 'Av. Nicolás Ayllón',
];

const CALLES_DONACION = [
  'Av. Javier Prado', 'Av. Angamos', 'Av. Colonial', 'Av. Venezuela',
  'Av. Próceres', 'Jr. Camaná', 'Av. Petit Thouars', 'Av. La Molina',
];

const REF_DON = [
  'Frente al parque municipal', 'A dos cuadras del mercado central',
  'Al costado de la posta médica', 'Esquina con paradero principal',
  'Puerta de carga lateral', 'Frente a la plaza principal',
];

const REF_ORG = [
  'Cerca de la loza deportiva', 'Detrás del colegio parroquial',
  'Frente al local comunal', 'A media cuadra del parque infantil',
  'Subiendo la escalera principal', 'Al lado del centro de salud',
];

const HORARIOS = [
  'Lun-Vie 08:00-18:00', 'Lun-Sáb 07:00-20:00',
  'Todos los días 09:00-17:00', 'Mar-Dom 10:00-19:00',
];

const NOTAS = [
  'Excedente de jornada con empaque en buen estado',
  'Lote fresco listo para recojo coordinado',
  'Productos seleccionados con control de calidad previo',
  'Alimentos de rotación rápida para atención inmediata',
  'Surtido variado de tienda y almacén local',
  'Donación por cierre de campaña de abastecimiento',
];

const OBS_DETALLE = [
  'Mantener en lugar fresco y seco',
  'Requiere transporte refrigerado',
  'Consumir o preparar en el día',
  'Sacos y cajas selladas de origen',
  'Coordinar recojo antes de la hora límite',
];

const DESC_INCIDENCIA_POR_TIPO = {
  1: [
    'Se reportó un retraso de 40 minutos en el punto de recojo por tráfico intenso',
    'La unidad llegó después de la hora acordada y se reprogramó la entrega',
  ],
  2: [
    'Se detectó una variación de temperatura durante el traslado del lote',
    'El producto refrigerado permaneció fuera de la cadena de frío por 25 minutos',
  ],
  3: [
    'La cantidad recibida fue menor a la publicada en la plataforma',
    'Se verificó una diferencia de peso respecto a lo registrado inicialmente',
  ],
  4: [
    'El contacto del donante no respondió al llegar a la dirección indicada',
    'No se ubicó la dirección de recojo y se coordinó una nueva visita',
  ],
  5: [
    'Uno de los paquetes presentó una abolladura leve durante el traslado',
    'El empaque de una caja se rompió y parte del lote quedó expuesto',
  ],
  6: [
    'El lote estaba próximo a vencer sin que se hubiera advertido al momento de la solicitud',
    'Se encontraron productos con fecha de vencimiento más corta de la informada',
  ],
  7: [
    'El vehículo presentó una falla mecánica y no pudo iniciar la ruta',
    'La unidad quedó detenida por una avería en el motor durante el recorrido',
  ],
  8: [
    'La entrega se reprogramó por tráfico intenso en la ruta prevista',
    'Se acordó una nueva fecha de recojo por coincidencia de horarios',
  ],
};

const COMENTARIOS_CALIF = [
  'Buena comunicación y cumplimiento de horarios',
  'Alimentos en buen estado y entrega ordenada',
  'Atención cordial en el punto de recojo',
  'Hubo demora leve, pero se logró completar la entrega',
  'Excelente coordinación durante todo el proceso',
];

const NOMBRES_ENC = [
  'Carlos', 'María', 'Luis', 'Rosa', 'Jorge', 'Elena', 'Pedro',
  'Lucía', 'Miguel', 'Sofía', 'Diego', 'Patricia', 'Andrés', 'Valeria',
];

const APELLIDOS_ENC = [
  'Quispe Pérez', 'Huamán Flores', 'Mamani Rojas', 'Chávez Mendoza',
  'Torres Vargas', 'Castro Paredes', 'Ramos Silva', 'Gutiérrez Díaz',
];

const VEHICULOS_POR_TIPO = {
  1: { marcas: ['Honda', 'Suzuki', 'Bajaj'], modelos: ['XR-190', 'GN-125', 'Pulsar 180'], base: 90, rango: 70 }, // Moto
  2: { marcas: ['Toyota', 'Kia', 'Hyundai'], modelos: ['Corolla', 'Rio', 'Accent'], base: 280, rango: 220 }, // Auto
  3: { marcas: ['Toyota', 'Nissan', 'Mitsubishi'], modelos: ['Hilux', 'NP300', 'L200'], base: 700, rango: 700 }, // Camioneta
  4: { marcas: ['Hyundai', 'Kia', 'Mitsubishi'], modelos: ['H-100', 'K2700', 'Canter'], base: 2200, rango: 2200 }, // Camión
};

// Los tipos se derivan del nombre para que la ficha sea coherente
// (un "Supermercado" no debería figurar como "Productor Agrícola").
function tipoDonanteId(nombre) {
  const n = nombre.toLowerCase();
  if (n.startsWith('supermercado')) return 1;
  if (n.startsWith('minimarket')) return 2;
  if (n.startsWith('restaurante')) return 3;
  if (n.startsWith('panader') || n.startsWith('panificadora') || n.startsWith('pasteler')) return 4;
  if (n.startsWith('agrícola') || n.startsWith('huerto') || n.startsWith('agroindustrias')) return 5;
  if (n.startsWith('mercado') || n.startsWith('bodega')) return 6;
  if (n.startsWith('avícola') || n.startsWith('lácteos')) return 7;
  if (n.startsWith('catering')) return 9;
  return 8;
}

function tipoOrganizacionId(nombre) {
  const n = nombre.toLowerCase();
  if (n.startsWith('comedor')) return 1;
  if (n.startsWith('olla')) return 2;
  if (n.startsWith('albergue')) return 3;
  if (n.startsWith('casa de reposo')) return 4;
  if (n.startsWith('parroquia')) return 5;
  if (n.startsWith('banco')) return 6;
  if (n.startsWith('asociación')) return 7;
  if (n.startsWith('refugio')) return 8;
  return 1;
}

// ---------------------------------------------------------------- catálogos
const distritos = DISTRITOS.map((nombre, i) => ({
  id: i + 1,
  nombre,
  ubigeo: String(150101 + i),
  provincia: 'Lima',
  departamento: 'Lima',
}));

const tipoDonante = TIPO_DONANTE.map((nombre, i) => ({ id: i + 1, nombre }));
const tipoOrganizacion = TIPO_ORGANIZACION.map((nombre, i) => ({ id: i + 1, nombre }));
const tipoAlimento = TIPO_ALIMENTO.map((nombre, i) => ({ id: i + 1, nombre }));
const tipoIncidencia = TIPO_INCIDENCIA.map((nombre, i) => ({ id: i + 1, nombre }));
const tipoDocumento = ['DNI', 'RUC', 'CARNET DE EXTRANJERIA', 'PASAPORTE'].map((nombre, i) => ({ id: i + 1, nombre }));
const tipoVehiculo = TIPO_VEHICULO.map((nombre, i) => ({ id: i + 1, nombre }));
const unidades = UNIDADES.map(([codigo, nombre], i) => ({ id: i + 1, codigo, nombre }));
const alimentos = ALIMENTOS.map(([cat, nombre, refrigeracion], i) => ({
  id: i + 1,
  categoria_id: TIPO_ALIMENTO.indexOf(cat) + 1,
  nombre,
  refrigeracion,
}));

// ---------------------------------------------------------------- usuarios
const PREFIJOS = [
  'contacto', 'logistica', 'donaciones', 'coordinacion', 'acopio', 'operaciones',
  'recepcion', 'almacen', 'comunidad', 'abastos', 'gestion', 'enlace',
  'solidaridad', 'despensa', 'red',
];
const DOMINIOS = ['replato.pe', 'alimentoslima.pe', 'comedorperu.org', 'mercadosolidario.pe', 'redvecinal.org'];

const usuarios = [];
for (let i = 1; i <= 80; i++) {
  const rol = i <= 5 ? 'ADMIN' : i <= 42 ? 'DONANTE' : 'ORGANIZACION';
  const estado = (i * 7) % 17 === 0 ? 'SUSPENDIDO' : (i * 11) % 23 === 0 ? 'INACTIVO' : 'ACTIVO';
  const pref = PREFIJOS[((i * 7 - 1) % 15 + 15) % 15];
  const dom = DOMINIOS[((i * 3 - 1) % 5 + 5) % 5];
  const correo = `${pref}.${rol.slice(0, 3).toLowerCase()}${pad(i)}@${dom}`;
  const fecha = addHours(addDays(NOW, -(420 - ((i * 13) % 390))), (i * 5) % 23);
  usuarios.push({
    id: i,
    correo,
    password_hash: `$2b$12$replatoSeedHash${pad(i * 7919, 34)}`,
    rol,
    estado,
    fecha_registro: iso(fecha),
  });
}

// ---------------------------------------------------------------- donantes
const usuariosDonante = usuarios.filter((u) => u.rol === 'DONANTE');
const donantes = usuariosDonante.slice(0, 37).map((u, idx0) => {
  const v = idx0 + 1;
  const esRuc = v % 3 !== 0;
  const lat = v % 7 === 0 ? null : round(-12.22 + ((v * 11) % 35) * 0.01, 7);
  const lon = v % 7 === 0 ? null : round(-77.14 + ((v * 7) % 24) * 0.01, 7);
  return {
    id: v,
    usuario_id: u.id,
    tipo_donante_id: tipoDonanteId(DONANTE_NOMBRES[v - 1]),
    tipo_documento_id: esRuc ? 2 : 1,
    nro_documento: esRuc ? String(20510000000 + v * 137) : String(41000000 + v * 1013),
    nombre: DONANTE_NOMBRES[v - 1],
    razon_social: esRuc ? `${DONANTE_NOMBRES[v - 1]} S.A.C.` : null,
    distrito_id: ((v * 7 - 1) % 32 + 32) % 32 + 1,
    direccion: `${CALLES_DON[((v * 5 - 1) % 12 + 12) % 12]} ${200 + (v * 197) % 4200}`,
    referencia_ubicacion: REF_DON[((v * 3 - 1) % 6 + 6) % 6],
    latitud: lat,
    longitud: lon,
    telefono: `9${pad(81000000 + v * 3719, 8)}`,
    horario_atencion: HORARIOS[((v * 3 - 1) % 4 + 4) % 4],
    estado: v % 9 === 0 ? 'SUSPENDIDO' : 'ACTIVO',
  };
});

// ---------------------------------------------------------------- organizaciones
const usuariosOrg = usuarios.filter((u) => u.rol === 'ORGANIZACION');
const organizaciones = usuariosOrg.slice(0, 38).map((u, idx0) => {
  const v = idx0 + 1;
  const lat = v % 8 === 0 ? null : round(-12.22 + ((v * 13) % 35) * 0.01, 7);
  const lon = v % 8 === 0 ? null : round(-77.14 + ((v * 9) % 24) * 0.01, 7);
  return {
    id: v,
    usuario_id: u.id,
    tipo_organizacion_id: tipoOrganizacionId(ORG_NOMBRES[v - 1]),
    ruc: String(20601000000 + v * 211),
    razon_social: `${ORG_NOMBRES[v - 1]} E.I.R.L.`,
    nombre: ORG_NOMBRES[v - 1],
    distrito_id: ((v * 11 - 1) % 32 + 32) % 32 + 1,
    direccion: `${CALLES_ORG[((v * 7 - 1) % 12 + 12) % 12]} ${150 + (v * 163) % 3500}`,
    referencia_ubicacion: REF_ORG[((v * 5 - 1) % 6 + 6) % 6],
    latitud: lat,
    longitud: lon,
    telefono: `9${pad(71000000 + v * 4123, 8)}`,
    capacidad_diaria_kg: round(80 + (v * 73) % 540 + (v % 4) * 12.5, 2),
    estado: v % 8 === 0 ? 'PENDIENTE' : v % 13 === 0 ? 'RECHAZADA' : 'VERIFICADA',
  };
});

// ---------------------------------------------------------------- donaciones
const ESTADOS_DON = (i) => {
  const m = (i * 7) % 11;
  if (m === 0) return 'ENTREGADA';
  if (m === 1) return 'PUBLICADA';
  if (m === 2) return 'RESERVADA';
  if (m === 3) return 'PUBLICADA';
  if (m === 4) return 'ENTREGADA';
  if (m === 5) return 'BORRADOR';
  if (m === 6) return 'PUBLICADA';
  if (m === 7) return 'RESERVADA';
  if (m === 8) return 'VENCIDA';
  if (m === 9) return 'CANCELADA';
  return 'PUBLICADA';
};

const donaciones = [];
for (let i = 1; i <= 60; i++) {
  const donante = donantes[((i * 7 - 1) % 37 + 37) % 37];
  const estado = ESTADOS_DON(i);
  const distritoId = i % 3 !== 0
    ? donante.distrito_id
    : ((i * 11 - 1) % 32 + 32) % 32 + 1;

  let fpub = addHours(addDays(NOW, -(240 - (i * 19) % 235)), (i * 3) % 18);
  if (estado === 'PUBLICADA' || estado === 'RESERVADA') {
    // Publicaciones vigentes: dentro de las últimas 96 horas.
    fpub = addHours(NOW, -((i * 13) % 96) - (i % 5) * 0.2);
  } else if (estado === 'ENTREGADA') {
    fpub = addHours(addDays(NOW, -(8 + ((i * 11) % 40))), (i * 3) % 18);
  }

  donaciones.push({
    id: i,
    donante_id: donante.id,
    detalle: NOTAS[((i * 5 - 1) % 6 + 6) % 6],
    distrito_id: distritoId,
    direccion_recojo: `${CALLES_DONACION[((i * 3 - 1) % 8 + 8) % 8]} ${200 + (i * 211) % 4100}`,
    latitud: round(-12.22 + ((i * 13) % 35) * 0.01, 7),
    longitud: round(-77.14 + ((i * 7) % 24) * 0.01, 7),
    estado,
    fecha_publicacion: iso(fpub),
    fecha_actualizacion: iso(addHours(fpub, 1 + ((i * 7) % 36))),
  });
}

// ---------------------------------------------------------------- detalle donación
const REF_DATE = midnight(NOW);
const fechaBase = new Date(REF_DATE);
const detalleDonacion = [];
let totalDet = 0;
for (const d of donaciones) {
  if (totalDet >= 95) break;
  // El script Oracle apunta a 95 líneas de detalle. Aseguramos que toda
  // donación tenga al menos un ítem: 60 bases + 35 segundos ítems = 95.
  const nItems = 1 + (d.id <= 35 ? 1 : 0);
  for (let k = 1; k <= nItems; k++) {
    if (totalDet >= 95) break;
    totalDet += 1;
    const t = totalDet;
    const tcons = ((t * 5) % 7) < 4 ? 'POR_CADUCAR' : 'PREPARADA';
    const cant = round(8 + (t * 29) % 165 + (t % 5) * 0.5, 3);
    const peso = t % 6 === 0 ? null : round(cant * (0.5 + ((t * 7) % 10) * 0.1), 3);

    let venc = null;
    if (tcons === 'POR_CADUCAR') {
      if (['ENTREGADA', 'VENCIDA', 'CANCELADA'].includes(d.estado)) {
        venc = dateOnly(addDays(midnight(new Date(d.fecha_publicacion)), 1 + (t * 3) % 6));
      } else {
        venc = dateOnly(addDays(fechaBase, 1 + (t * 5) % 14));
      }
    }

    detalleDonacion.push({
      id: t,
      donacion_id: d.id,
      alimento_id: ((t * 11 - 1) % 41 + 41) % 41 + 1,
      unidad_id: ((t * 7 - 1) % 5 + 5) % 5 + 1,
      tipo_conservacion: tcons,
      cantidad: cant,
      peso_kg: peso,
      fecha_vencimiento: venc,
      observacion: OBS_DETALLE[((t * 3 - 1) % 5 + 5) % 5],
      hora_limite_recojo: iso(addHours(new Date(d.fecha_publicacion), 6 + (t * 5) % 30)),
    });
  }
}

// ---------------------------------------------------------------- solicitudes
const orgsVerificadas = organizaciones.filter((o) => o.estado === 'VERIFICADA');
const solicitudes = [];
let vIdx = 0;
for (const d of donaciones.filter((x) => ['PUBLICADA', 'RESERVADA', 'ENTREGADA'].includes(x.estado))) {
  if (solicitudes.length >= 50) break;
  for (let m = 1; m <= 1 + (d.id % 2); m++) {
    if (solicitudes.length >= 50) break;
    vIdx += 1;
    let estado;
    if (d.estado === 'ENTREGADA') {
      estado = 'ACEPTADA';
    } else {
      const map = ['ACEPTADA', 'PENDIENTE', 'ACEPTADA', 'PENDIENTE', 'RECHAZADA', 'PENDIENTE', 'CANCELADA'];
      estado = map[(vIdx * 5) % 7];
    }
    const org = orgsVerificadas[((vIdx * 7 - 1) % orgsVerificadas.length + orgsVerificadas.length) % orgsVerificadas.length];
    if (solicitudes.some((s) => s.donacion_id === d.id && s.organizacion_id === org.id)) continue;

    const fsolRaw = addHours(new Date(d.fecha_publicacion), 1 + (vIdx * 3) % 20);
    // Una solicitud no puede haber ocurrido en el futuro.
    const fsol = fsolRaw.getTime() > NOW.getTime()
      ? new Date(NOW.getTime() - ((vIdx % 8) + 1) * 15 * 60 * 1000)
      : fsolRaw;
    solicitudes.push({
      id: solicitudes.length + 1,
      donacion_id: d.id,
      organizacion_id: org.id,
      fecha_solicitud: iso(fsol),
      fecha_respuesta: ['ACEPTADA', 'RECHAZADA'].includes(estado)
        ? iso(addHours(fsol, 1 + (vIdx * 2) % 10))
        : null,
      fecha_actualizacion: iso(addHours(fsol, 2 + (vIdx * 4) % 16)),
      estado,
    });
  }
}

// La organización demo (usuario 43 / organización 1) debe tener actividad
// reciente para que su panel muestre el flujo completo, no solo historial.
const demoOrgId = 1;
const estadoDemoOrg = (id) => solicitudes.some((s) => s.organizacion_id === demoOrgId && s.donacion_id === id);
const activasParaDemo = solicitudes.filter((s) => {
  const don = donaciones.find((d) => d.id === s.donacion_id);
  return don
    && (don.estado === 'PUBLICADA' || don.estado === 'RESERVADA')
    && !estadoDemoOrg(s.donacion_id)
    && (s.estado === 'PENDIENTE' || s.estado === 'ACEPTADA');
});
const demoPendiente = activasParaDemo.find((s) => s.estado === 'PENDIENTE');
if (demoPendiente) demoPendiente.organizacion_id = demoOrgId;
const demoAceptada = activasParaDemo.find(
  (s) => s.estado === 'ACEPTADA' && s.donacion_id !== demoPendiente?.donacion_id,
);
if (demoAceptada) demoAceptada.organizacion_id = demoOrgId;

// El donante demo (usuario 6 / donante 1) recibe una solicitud pendiente
// sobre su publicación vigente para poder aceptar o rechazar en la demo.
const demoDonacion = donaciones.find((d) => d.donante_id === 1 && d.estado === 'PUBLICADA')
  ?? donaciones.find((d) => d.donante_id === 1 && d.estado === 'RESERVADA');
if (demoDonacion) {
  const orgSolicitante = organizaciones.find(
    (o) => o.estado === 'VERIFICADA'
      && !solicitudes.some((s) => s.donacion_id === demoDonacion.id && s.organizacion_id === o.id),
  );
  if (orgSolicitante) {
    const fsol = addHours(new Date(demoDonacion.fecha_publicacion), 2);
    solicitudes.push({
      id: solicitudes.length + 1,
      donacion_id: demoDonacion.id,
      organizacion_id: orgSolicitante.id,
      fecha_solicitud: iso(fsol),
      fecha_respuesta: null,
      fecha_actualizacion: iso(addHours(fsol, 1)),
      estado: 'PENDIENTE',
    });
  }
}

// ---------------------------------------------------------------- detalle solicitud
const detalleSolicitud = [];
let seq = 0;
for (const s of solicitudes) {
  const detalles = detalleDonacion.filter((dd) => dd.donacion_id === s.donacion_id);
  for (const dd of detalles) {
    seq += 1;
    if (seq % 5 === 0) continue;
    const fracMap = [1, 0.5, 0.35, 0.65, 0.25];
    const frac = fracMap[(seq * 3) % 5];
    const pedida = Math.max(0.5, round(dd.cantidad * frac, 3));
    detalleSolicitud.push({
      id: detalleSolicitud.length + 1,
      solicitud_id: s.id,
      donacion_id: s.donacion_id,
      detalle_donacion_id: dd.id,
      cantidad: pedida,
    });
  }
}

// ---------------------------------------------------------------- flota
const vehiculos = [];
for (let i = 1; i <= 36; i++) {
  // El primer vehículo (organización demo) es una camioneta; luego se
  // alternan camión, auto y moto para que la flota se vea variada.
  const tipo = [3, 4, 2, 1][(i - 1) % 4];
  const spec = VEHICULOS_POR_TIPO[tipo];
  const k = i % 3;
  vehiculos.push({
    id: i,
    organizacion_id: ((i * 5 - 1) % organizaciones.length + organizaciones.length) % organizaciones.length + 1,
    tipo_vehiculo_id: tipo,
    nro_placa: `${String.fromCharCode(65 + (i * 3) % 25)}${String.fromCharCode(65 + (i * 7) % 25)}${String.fromCharCode(65 + (i * 11) % 25)}-${pad(100 + (i * 37) % 899, 3)}`,
    marca_vehiculo: spec.marcas[k],
    modelo_vehiculo: spec.modelos[k],
    capacidad_carga_kg: round(spec.base + (i * 137) % spec.rango + (i % 3) * 15, 2),
  });
}

const encargados = [];
for (let i = 1; i <= 36; i++) {
  encargados.push({
    id: i,
    organizacion_id: ((i * 7 - 1) % organizaciones.length + organizaciones.length) % organizaciones.length + 1,
    tipo_documento_id: 1,
    nro_documento: String(72000000 + i * 1357),
    nombres: NOMBRES_ENC[((i * 5 - 1) % 14 + 14) % 14],
    apellidos: APELLIDOS_ENC[((i * 3 - 1) % 8 + 8) % 8],
    telefono: `9${pad(62000000 + i * 4817, 8)}`,
  });
}

// ---------------------------------------------------------------- entregas
const entregas = [];
const solicitudesAceptadas = solicitudes.filter((s) => s.estado === 'ACEPTADA');
let cntEnt = 0;
for (const s of solicitudesAceptadas) {
  if (cntEnt >= 36) break;
  cntEnt += 1;
  const map = ['COMPLETADO', 'EN_RUTA', 'COMPLETADO', 'PROGRAMADO', 'COMPLETADO', 'FALLIDO', 'CANCELADA'];
  const sit = map[(cntEnt * 3) % 7];
  const fprog = addHours(new Date(s.fecha_solicitud), 2 + (cntEnt * 5) % 20);
  const fsal = ['COMPLETADO', 'EN_RUTA', 'FALLIDO'].includes(sit)
    ? addHours(fprog, 1 + cntEnt % 3) : null;
  const flleg = sit === 'COMPLETADO' ? addHours(fsal, 1 + (cntEnt * 2) % 4) : null;
  entregas.push({
    id: cntEnt,
    solicitud_id: s.id,
    vehiculo_id: ((cntEnt * 5 - 1) % 36 + 36) % 36 + 1,
    situacion_entrega: sit,
    momento_programado: iso(fprog),
    momento_salida: fsal ? iso(fsal) : null,
    momento_llegada: flleg ? iso(flleg) : null,
    latitud: round(-12.22 + ((cntEnt * 11) % 35) * 0.01, 7),
    longitud: round(-77.14 + ((cntEnt * 7) % 24) * 0.01, 7),
    evidencia_fotografica_url: sit === 'COMPLETADO'
      ? `https://evidencias.replato.pe/entregas/sol_${s.id}.jpg` : null,
    observaciones: sit === 'COMPLETADO' ? 'Entrega conforme y recepcionada en destino'
      : sit === 'EN_RUTA' ? 'Unidad en traslado hacia punto de entrega'
      : sit === 'PROGRAMADO' ? 'Pendiente de inicio de ruta'
      : sit === 'FALLIDO' ? 'No se pudo concretar en el horario previsto'
      : 'Entrega cancelada por coordinación',
    fecha_actualizacion: iso(addHours(fprog, 1 + (cntEnt * 3) % 5)),
  });
}

const entregaEncargado = [];
for (const e of entregas) {
  for (let k = 1; k <= 1 + (e.id % 2); k++) {
    const encId = ((e.id * 5 + k * 3) - 1) % 36 + 1;
    if (entregaEncargado.some((x) => x.entrega_id === e.id && x.encargado_id === encId)) continue;
    entregaEncargado.push({
      entrega_id: e.id,
      encargado_id: encId,
      rol_operativo: k === 1 ? 'RESPONSABLE' : 'CHOFER',
      firmo_entrega: e.situacion_entrega === 'COMPLETADO' && k === 1 ? 1 : 0,
    });
  }
}

// ---------------------------------------------------------------- incidencias
const incidencias = [];
let cntInc = 0;
for (const e of entregas) {
  if (cntInc >= 32) break;
  cntInc += 1;
  const tipoInc = ((cntInc * 5 - 1) % 8 + 8) % 8 + 1;
  const descripciones = DESC_INCIDENCIA_POR_TIPO[tipoInc];
  incidencias.push({
    id: cntInc,
    entrega_id: e.id,
    usuario_reporta_id: ((cntInc * 7 - 1) % 80 + 80) % 80 + 1,
    tipo_incidencia_id: tipoInc,
    descripcion: descripciones[(cntInc - 1) % descripciones.length],
    estado: cntInc % 3 === 1 ? 'ABIERTA' : cntInc % 3 === 2 ? 'EN_REVISION' : 'RESUELTA',
    fecha_reporte: iso(addHours(new Date(e.momento_programado), 1 + (cntInc * 2) % 8)),
  });
}

// ---------------------------------------------------------------- calificaciones
const calificaciones = [];
let cntCal = 0;
for (const e of entregas) {
  if (cntCal >= 36) break;
  cntCal += 1;
  let evador = ((cntCal * 5 - 1) % 80 + 80) % 80 + 1;
  let evado = ((cntCal * 5 + 1) % 80 + 80) % 80 + 1;
  if (evador === evado) evado = ((cntCal * 5 + 2) % 80 + 80) % 80 + 1;
  calificaciones.push({
    id: cntCal,
    entrega_id: e.id,
    evaluador_id: evador,
    evaluado_id: evado,
    puntaje: 1 + (cntCal * 3) % 5,
    comentario: COMENTARIOS_CALIF[((cntCal * 4 - 1) % 5 + 5) % 5],
    fecha: iso(addHours(new Date(e.momento_programado), 2 + (cntCal * 3) % 12)),
  });
}

const seed = {
  meta: {
    nombre: 'Replato',
    generado: iso(NOW),
    fuente: 'Llenado_Replato.sql / Tablas_Replato.sql',
  },
  distritos,
  tipoDonante,
  tipoOrganizacion,
  tipoAlimento,
  tipoIncidencia,
  tipoDocumento,
  tipoVehiculo,
  unidades,
  alimentos,
  usuarios,
  donantes,
  organizaciones,
  donaciones,
  detalleDonacion,
  solicitudes,
  detalleSolicitud,
  vehiculos,
  encargados,
  entregas,
  entregaEncargado,
  incidencias,
  calificaciones,
};

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify(seed, null, 2));

console.log('Seed generado en', OUT);
console.table({
  usuarios: usuarios.length,
  donantes: donantes.length,
  organizaciones: organizaciones.length,
  donaciones: donaciones.length,
  detalleDonacion: detalleDonacion.length,
  solicitudes: solicitudes.length,
  detalleSolicitud: detalleSolicitud.length,
  entregas: entregas.length,
  incidencias: incidencias.length,
  calificaciones: calificaciones.length,
});
console.log('Donaciones PUBLICADA:', donaciones.filter((d) => d.estado === 'PUBLICADA').length);
