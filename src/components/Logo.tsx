import { navigate } from '../lib/router';

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <button className="logo" onClick={() => navigate('/')} aria-label="Replato, ir al inicio">
      <span className="logo-mark" aria-hidden="true">
        <svg viewBox="0 0 64 64" width="34" height="34">
          <circle cx="32" cy="36" r="16" fill="none" stroke="currentColor" strokeWidth="2.4" />
          <path d="M32 22c9 0 14-5 14-11-9 0-14 5-14 11Z" fill="#d9a441" />
          <path d="M32 22c-8 0-13-4-13-10 8 0 13 4 13 10Z" fill="#7fa07d" />
          <path d="M32 22v12" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      </span>
      {!compact && (
        <span className="logo-word">
          replato<span className="logo-dot">.</span>
        </span>
      )}
    </button>
  );
}
