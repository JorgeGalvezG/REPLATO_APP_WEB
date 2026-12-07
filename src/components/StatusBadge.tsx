export function StatusBadge({ label, tone = 'neutral' }: { label: string; tone?: string }) {
  return <span className={`badge badge--${tone}`}>{label}</span>;
}
