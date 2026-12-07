import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, ArrowRight, Check, Minus, Plus } from 'lucide-react';
import type { DonacionVista } from '../lib/selectors';
import { useStore } from '../lib/store';
import { useToast } from './Toast';
import { Dialog } from './Dialog';
import { CONSERVACION_LABEL, fmtDate, fmtQty } from '../lib/format';
import { navigate } from '../lib/router';

interface Props {
  open: boolean;
  onClose: () => void;
  view: DonacionVista;
}

export function RequestDialog({ open, onClose, view }: Props) {
  const { session, db, createSolicitud } = useStore();
  const toast = useToast();
  const [cantidades, setCantidades] = useState<Record<number, number>>({});

  const org = useMemo(
    () => (session?.rol === 'ORGANIZACION' ? db.organizaciones.find((o) => o.usuario_id === session.id) : undefined),
    [db.organizaciones, session],
  );

  useEffect(() => {
    if (!open) return;
    const inicial: Record<number, number> = {};
    view.items.forEach((item) => {
      if (item.disponible > 0) inicial[item.detalle.id] = Math.min(item.disponible, 1);
    });
    setCantidades(inicial);
  }, [open, view]);

  const totalSeleccionado = Object.values(cantidades).reduce((acc, n) => acc + (Number.isFinite(n) ? n : 0), 0);
  const puedeSolicitar = Boolean(org && org.estado === 'VERIFICADA' && totalSeleccionado > 0);

  const ajustar = (detalleId: number, delta: number, max: number) => {
    setCantidades((prev) => {
      const actual = prev[detalleId] ?? 0;
      const siguiente = Math.max(0, Math.min(max, Math.round((actual + delta) * 100) / 100));
      return { ...prev, [detalleId]: siguiente };
    });
  };

  const enviar = () => {
    const result = createSolicitud(view.donacion.id, cantidades);
    if (!result.ok) {
      toast(result.error ?? 'No se pudo enviar la solicitud.', 'error');
      return;
    }
    toast('Solicitud enviada. El donante recibirá tu pedido y podrá aceptarlo.');
    onClose();
    navigate('/panel/organizacion');
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Solicitar esta donación"
      eyebrow={`${view.donante?.nombre ?? 'Donante'} · ${view.distrito}`}
      wide
      footer={
        <div className="request-foot">
          <div>
            <span className="request-foot-label">Total solicitado</span>
            <strong>{fmtQty(totalSeleccionado)} unidades</strong>
          </div>
          <div className="request-foot-actions">
            <button className="btn btn--ghost" onClick={onClose}>Cancelar</button>
            <button className="btn btn--dark" onClick={enviar} disabled={!puedeSolicitar}>
              Enviar solicitud <ArrowRight size={16} />
            </button>
          </div>
        </div>
      }
    >
      {!session && (
        <div className="inline-alert">
          <AlertCircle size={18} />
          <div>
            <strong>Necesitas una cuenta de organización</strong>
            <p>Inicia sesión como organización social verificada para solicitar alimentos.</p>
            <button className="btn btn--dark btn--sm" onClick={() => { onClose(); navigate('/ingresar'); }}>
              Ingresar como organización
            </button>
          </div>
        </div>
      )}

      {session && session.rol !== 'ORGANIZACION' && (
        <div className="inline-alert">
          <AlertCircle size={18} />
          <div>
            <strong>Tu cuenta es de {session.rol === 'DONANTE' ? 'donante' : 'administración'}</strong>
            <p>Solo las organizaciones sociales pueden solicitar donaciones.</p>
          </div>
        </div>
      )}

      {org && org.estado !== 'VERIFICADA' && (
        <div className="inline-alert">
          <AlertCircle size={18} />
          <div>
            <strong>Tu organización está {org.estado.toLowerCase()}</strong>
            <p>La administración debe verificarla antes de que puedas solicitar alimentos.</p>
          </div>
        </div>
      )}

      <div className="request-summary">
        <div>
          <span>Recojo</span>
          <strong>{view.donacion.direccion_recojo}</strong>
        </div>
        <div>
          <span>Horario</span>
          <strong>{view.donante?.horario_atencion ?? 'Coordinar con el donante'}</strong>
        </div>
        <div>
          <span>Publicado</span>
          <strong>{fmtDate(view.donacion.fecha_publicacion)}</strong>
        </div>
      </div>

      <div className="request-items">
        <div className="request-items-head">
          <span>Alimento</span>
          <span>Conservación</span>
          <span>Disponible</span>
          <span>Cantidad</span>
        </div>
        {view.items.map((item) => (
          <div className="request-item" key={item.detalle.id}>
            <div className="request-item-name">
              <strong>{item.alimento?.nombre}</strong>
              <small>{item.categoria} · {item.unidad}</small>
            </div>
            <div>
              <span className={`pill ${item.detalle.tipo_conservacion === 'POR_CADUCAR' ? 'pill--amber' : 'pill--neutral'}`}>
                {CONSERVACION_LABEL[item.detalle.tipo_conservacion]}
              </span>
              {item.detalle.fecha_vencimiento && (
                <small className="request-item-venc">Vence {fmtDate(item.detalle.fecha_vencimiento)}</small>
              )}
            </div>
            <div className="request-item-avail">
              <strong>{fmtQty(item.disponible)}</strong>
              <small>{item.unidad}</small>
            </div>
            <div className="stepper">
              <button
                onClick={() => ajustar(item.detalle.id, -0.5, item.disponible)}
                disabled={!org || item.disponible <= 0}
                aria-label="Restar"
              >
                <Minus size={13} />
              </button>
              <input
                type="number"
                min={0}
                max={item.disponible}
                step={0.5}
                value={cantidades[item.detalle.id] ?? 0}
                onChange={(e) => {
                  const value = Math.max(0, Math.min(item.disponible, Number(e.target.value) || 0));
                  setCantidades((prev) => ({ ...prev, [item.detalle.id]: value }));
                }}
                disabled={!org || item.disponible <= 0}
              />
              <button
                onClick={() => ajustar(item.detalle.id, 0.5, item.disponible)}
                disabled={!org || item.disponible <= 0}
                aria-label="Sumar"
              >
                <Plus size={13} />
              </button>
              <button
                className="stepper-all"
                onClick={() => setCantidades((prev) => ({ ...prev, [item.detalle.id]: item.disponible }))}
                disabled={!org || item.disponible <= 0}
                title="Solicitar todo lo disponible"
              >
                <Check size={12} /> Todo
              </button>
            </div>
          </div>
        ))}
      </div>

      <p className="request-note">
        Al enviar la solicitud, el donante revisará tu pedido. Si la acepta, podrás programar
        el recojo con tu vehículo y encargado desde tu panel.
      </p>
    </Dialog>
  );
}
