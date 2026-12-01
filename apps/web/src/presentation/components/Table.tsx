import { clsx } from 'clsx';
import type { CSSProperties, KeyboardEvent, ReactNode } from 'react';

export type TableRow = {
  key: string;
  cells: ReactNode[];
  highlight?: boolean;
  onClick?: () => void;
  testId?: string;
};

const EMPTY_STYLE = { padding: '14px 12px', fontSize: 13 };

/** Enter ou espaço na linha focada fazem o mesmo que o clique (não vale dentro de um campo da linha). */
function activateOnKey(onClick: () => void) {
  return (event: KeyboardEvent<HTMLTableRowElement>) => {
    if (event.target !== event.currentTarget) return;
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    onClick();
  };
}

/**
 * `<table>` desenhada em grid CSS (cada linha é um grid com `widths`). Os rótulos de
 * `cols` identificam as colunas e precisam ser únicos (`''` para a coluna de ações).
 * Linha com `onClick` entra na ordem de tabulação e responde a Enter/espaço.
 */
export function Table({
  cols,
  widths,
  rows,
  align,
  dense,
  emptyText,
}: {
  cols: readonly string[];
  widths: string;
  rows: TableRow[];
  align?: (CSSProperties['textAlign'] | null)[];
  dense?: boolean;
  emptyText?: string;
}) {
  const gridStyle = { gridTemplateColumns: widths };
  return (
    <table className={clsx('s-table', dense && 'is-dense')}>
      <thead>
        <tr className="s-tr s-th" style={gridStyle}>
          {cols.map((col, i) => (
            <th key={col} scope="col" style={{ textAlign: align?.[i] ?? 'left' }}>
              {col}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.length === 0 ? (
          <tr>
            <td className="s-dim" style={EMPTY_STYLE}>
              {emptyText ?? 'Nenhum registro'}
            </td>
          </tr>
        ) : null}
        {rows.map((row) => (
          <tr
            key={row.key}
            data-testid={row.testId}
            className={clsx('s-tr', row.highlight && 'is-hl', row.onClick && 'is-selectable')}
            style={gridStyle}
            tabIndex={row.onClick ? 0 : undefined}
            onClick={row.onClick}
            onKeyDown={row.onClick ? activateOnKey(row.onClick) : undefined}
          >
            {row.cells.map((cell, j) => (
              <td key={cols[j]} style={{ textAlign: align?.[j] ?? 'left' }}>
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
