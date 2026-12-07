import type { ReactNode } from 'react';
import { Database } from 'lucide-react';

interface Tab { key: string; label: string; count?: number }

interface PanelShellProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  tabs: Tab[];
  active: string;
  onChange: (key: string) => void;
  children: ReactNode;
  actions?: ReactNode;
  accent?: 'donante' | 'organizacion' | 'admin';
}

export function PanelShell({ eyebrow, title, subtitle, tabs, active, onChange, children, actions, accent = 'organizacion' }: PanelShellProps) {
  return (
    <main className={`panel-page panel-page--${accent}`}>
      <div className="panel-top">
        <div className="panel-heading">
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="panel-title">{title}</h1>
          <p className="panel-sub">{subtitle}</p>
        </div>
        <div className="panel-heading-side">
          <span className="demo-chip"><Database size={13} /> Datos de demostración</span>
          {actions}
        </div>
      </div>

      <nav className="panel-tabs" aria-label="Secciones del panel">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            className={active === tab.key ? 'panel-tab is-active' : 'panel-tab'}
            onClick={() => onChange(tab.key)}
          >
            {tab.label}
            {typeof tab.count === 'number' && <span className="panel-tab-count">{tab.count}</span>}
          </button>
        ))}
      </nav>

      <div className="panel-body">{children}</div>
    </main>
  );
}

export function StatCard({ label, value, hint, icon, tone = 'plain' }: {
  label: string;
  value: ReactNode;
  hint?: string;
  icon?: ReactNode;
  tone?: 'plain' | 'green' | 'amber' | 'terracotta';
}) {
  return (
    <div className={`stat-card stat-card--${tone}`}>
      <div className="stat-card-top">
        <span>{label}</span>
        {icon && <span className="stat-card-icon">{icon}</span>}
      </div>
      <strong className="stat-card-value">{value}</strong>
      {hint && <small className="stat-card-hint">{hint}</small>}
    </div>
  );
}
