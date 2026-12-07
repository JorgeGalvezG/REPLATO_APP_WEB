import {
  ArrowRight, BadgeCheck, Building2, CalendarClock, CheckCircle2, ClipboardList,
  Database, HandHeart, PackagePlus, ShieldCheck, Star, Truck, Users,
} from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { HANDS_IMAGE, VOLUNTEER_IMAGE } from '../lib/format';
import { navigate } from '../lib/router';

const PROCESO = [
  {
    icon: PackagePlus,
    titulo: 'El donante publica',
    texto: 'Registra el excedente del día: alimento, categoría, cantidad, unidad, conservación, vencimiento y punto de recojo. La publicación queda visible de inmediato.',
    tablas: 'DONACION · DETALLE_DONACION · ALIMENTO · DISTRITO',
  },
  {
    icon: HandHeart,
    titulo: 'La organización solicita',
    texto: 'Una organización verificada elige las cantidades que realmente necesita. El sistema descuenta el stock comprometido para evitar sobrepedidos.',
    tablas: 'SOLICITUD · DETALLE_SOLICITUD · STOCK DISPONIBLE',
  },
  {
    icon: BadgeCheck,
    titulo: 'El donante acepta',
    texto: 'El donante revisa el pedido y responde. Al aceptar, la donación pasa a reservada y la organización puede coordinar el recojo.',
    tablas: 'SOLICITUD.ESTADO · DONACION.ESTADO',
  },
  {
    icon: Truck,
    titulo: 'Se entrega y se califica',
    texto: 'La organización asigna vehículo y encargado, marca salida y llegada, adjunta evidencia y reporta incidencias. Ambas partes se califican.',
    tablas: 'ENTREGA · ENTREGA_ENCARGADO · INCIDENCIA · CALIFICACION',
  },
];

const REQUISITOS_DONANTE = [
  'RUC o DNI vigente y razón social si aplica',
  'Dirección exacta y horario de atención para el recojo',
  'Alimentos aptos para consumo humano, con empaque y conservación adecuados',
  'Declarar fecha de vencimiento cuando el alimento está próximo a caducar',
  'Responder las solicitudes en un plazo razonable',
];

const REQUISITOS_ORG = [
  'Registro de la organización y RUC',
  'Dirección, teléfono y capacidad diaria en kilos',
  'Verificación por parte del equipo administrador',
  'Vehículo y encargado registrados para coordinar entregas',
  'Calificar la entrega y reportar incidencias con transparencia',
];

const TABLAS = [
  ['USUARIO', 'Cuentas con rol ADMIN, DONANTE u ORGANIZACION'],
  ['DONANTE / ORGANIZACION', 'Perfiles de los dos actores de la red'],
  ['DONACION / DETALLE_DONACION', 'Publicaciones y sus líneas de alimentos'],
  ['SOLICITUD / DETALLE_SOLICITUD', 'Pedidos parciales o totales sobre una donación'],
  ['ENTREGA / ENTREGA_ENCARGADO', 'Logística, vehículo, responsables y firma'],
  ['INCIDENCIA / CALIFICACION', 'Reputación y resolución de problemas'],
];

const FAQ = [
  {
    q: '¿La donación es gratuita?',
    a: 'Sí. Replato no vende alimentos: conecta excedentes con organizaciones sociales que los necesitan. Tampoco se cobra comisión a las organizaciones.',
  },
  {
    q: '¿Quién puede solicitar alimentos?',
    a: 'Solo organizaciones sociales verificadas: comedores populares, ollas comunes, albergues, casas de reposo, parroquias y bancos de alimentos locales.',
  },
  {
    q: '¿Cómo se evita que una donación se solicite dos veces?',
    a: 'Cada línea de detalle descuenta lo comprometido en solicitudes pendientes o aceptadas. Si el stock llega a cero, la publicación deja de mostrarse en el marketplace.',
  },
  {
    q: '¿Qué pasa si una entrega falla?',
    a: 'La entrega queda como fallida y puede programarse un nuevo intento. La incidencia queda registrada y afecta la reputación del responsable.',
  },
];

export function HowItWorks() {
  return (
    <main className="page how-page">
      <section className="how-hero">
        <div className="how-hero-copy">
          <p className="eyebrow eyebrow--rule">Cómo funciona</p>
          <h1>
            Del excedente a la olla,
            <br />
            <em>sin perder el rastro.</em>
          </h1>
          <p>
            Replato ordena un proceso que hoy ocurre por llamadas y mensajes sueltos:
            publicar, solicitar, aceptar, entregar y calificar. Cada paso queda
            registrado en una base de datos relacional.
          </p>
          <div className="how-hero-actions">
            <button className="btn btn--dark btn--lg" onClick={() => navigate('/')}>
              Ver donaciones <ArrowRight size={17} />
            </button>
            <button className="btn btn--outline btn--lg" onClick={() => navigate('/ingresar')}>
              Ingresar a la demo
            </button>
          </div>
        </div>
        <div className="how-hero-media">
          <SafeImage src={HANDS_IMAGE} alt="Canasta de vegetales frescos" className="how-hero-img" label="Alimentos" />
          <div className="how-hero-badge">
            <ShieldCheck size={17} />
            <div>
              <strong>Organizaciones verificadas</strong>
              <span>Revisión manual antes de habilitar solicitudes</span>
            </div>
          </div>
        </div>
      </section>

      <section className="how-process">
        <div className="section-head">
          <div>
            <p className="eyebrow">El recorrido de una donación</p>
            <h2 className="section-title">Cuatro momentos, un mismo registro</h2>
          </div>
          <span className="how-process-note">Cada paso actualiza el estado en la base de datos.</span>
        </div>

        <div className="process-list">
          {PROCESO.map((paso, i) => (
            <article className="process-item" key={paso.titulo}>
              <div className="process-number">{String(i + 1).padStart(2, '0')}</div>
              <div className="process-icon"><paso.icon size={20} /></div>
              <div className="process-copy">
                <h3>{paso.titulo}</h3>
                <p>{paso.texto}</p>
                <span className="process-tables"><Database size={12} /> {paso.tablas}</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="how-roles" id="organizaciones">
        <div className="role-panel role-panel--donante">
          <div className="role-panel-head">
            <span className="role-icon"><Building2 size={20} /></span>
            <div>
              <p className="eyebrow">Para donantes</p>
              <h2>Negocios que prefieren donar antes que botar</h2>
            </div>
          </div>
          <ul>
            {REQUISITOS_DONANTE.map((item) => (
              <li key={item}><CheckCircle2 size={15} /> {item}</li>
            ))}
          </ul>
          <button className="btn btn--dark" onClick={() => navigate('/ingresar')}>
            Publicar una donación <ArrowRight size={16} />
          </button>
        </div>

        <div className="role-panel role-panel--org">
          <div className="role-panel-head">
            <span className="role-icon"><Users size={20} /></span>
            <div>
              <p className="eyebrow">Para organizaciones</p>
              <h2>Espacios que alimentan a su comunidad cada día</h2>
            </div>
          </div>
          <ul>
            {REQUISITOS_ORG.map((item) => (
              <li key={item}><CheckCircle2 size={15} /> {item}</li>
            ))}
          </ul>
          <button className="btn btn--dark" onClick={() => navigate('/ingresar')}>
            Solicitar alimentos <ArrowRight size={16} />
          </button>
        </div>
      </section>

      <section className="how-model">
        <div className="how-model-copy">
          <p className="eyebrow">Debajo de la interfaz</p>
          <h2>Un modelo relacional, no una hoja de cálculo</h2>
          <p>
            La aplicación funciona sobre el esquema Oracle de Replato: 17 tablas,
            catálogos normalizados, claves foráneas compuestas, restricciones de
            integridad y vistas para disponibilidad y resumen de solicitudes.
          </p>
          <div className="model-points">
            <div><ClipboardList size={16} /><span>Solicitudes parciales por línea de detalle</span></div>
            <div><CalendarClock size={16} /><span>Control de vencimientos y cadena de frío</span></div>
            <div><Star size={16} /><span>Calificación mutua entre donante y organización</span></div>
            <div><ShieldCheck size={16} /><span>Una sola entrega activa por solicitud</span></div>
          </div>
        </div>

        <div className="how-model-table">
          <div className="model-table-head">
            <Database size={16} />
            <span>Tablas que usa la demo</span>
          </div>
          {TABLAS.map(([tabla, desc]) => (
            <div className="model-row" key={tabla}>
              <code>{tabla}</code>
              <span>{desc}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="how-faq">
        <div className="section-head">
          <div>
            <p className="eyebrow">Preguntas frecuentes</p>
            <h2 className="section-title">Lo que suelen preguntar antes de entrar</h2>
          </div>
        </div>
        <div className="faq-list">
          {FAQ.map((item) => (
            <details className="faq-item" key={item.q}>
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="how-cta">
        <div className="how-cta-inner">
          <div>
            <p className="eyebrow eyebrow--light">Empieza por una cuenta</p>
            <h2>La red ya tiene alimentos. Falta tu organización en la mesa.</h2>
          </div>
          <div className="how-cta-actions">
            <button className="btn btn--light btn--lg" onClick={() => navigate('/ingresar')}>
              Ingresar a Replato <ArrowRight size={17} />
            </button>
            <button className="btn btn--outline-light btn--lg" onClick={() => navigate('/')}>
              Explorar donaciones
            </button>
          </div>
        </div>
        <SafeImage src={VOLUNTEER_IMAGE} alt="Voluntariado clasificando alimentos" className="how-cta-img" label="Voluntariado" />
      </section>
    </main>
  );
}
