import { clsx } from 'clsx';
import { useId, type ReactNode } from 'react';

export function Modal({
  title,
  onClose,
  children,
  width,
  instant,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  width?: number;
  /** Sem animação de entrada: para modais abertos por atalho ou dezenas de vezes por dia (PDV). */
  instant?: boolean;
}) {
  const titleId = useId();
  return (
    <div
      className={clsx('s-overlay', instant && 'is-instant')}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="s-modal"
        style={width ? { width } : undefined}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <div className="s-modal-title" id={titleId}>
          {title}
        </div>
        {children}
      </div>
    </div>
  );
}

/** Rodapé padrão dos modais: ações alinhadas à direita. */
export function ModalActions({ children }: { children: ReactNode }) {
  return <div className="flex gap-2 justify-end mt-3.5">{children}</div>;
}
