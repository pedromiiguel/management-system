import { clsx } from 'clsx';

export type TBar = {
  /** Identidade da barra (o mês, o dia…), usada como `key`. */
  key: string;
  label: string;
  value: number;
};

export function BarChart({
  bars,
  height = 150,
  highlightKey,
}: {
  bars: TBar[];
  height?: number;
  highlightKey?: string;
}) {
  const max = Math.max(...bars.map((bar) => bar.value), 1);
  return (
    <div className="s-bars" style={{ height }}>
      {bars.map((bar) => (
        <div key={bar.key} className="s-bar-col">
          <div
            className={clsx('s-bar', bar.key === highlightKey && 'is-hl')}
            style={{ height: `${Math.max(4, (bar.value / max) * 100)}%` }}
            title={String(bar.value)}
          />
          <div className="s-bar-label">{bar.label}</div>
        </div>
      ))}
    </div>
  );
}
