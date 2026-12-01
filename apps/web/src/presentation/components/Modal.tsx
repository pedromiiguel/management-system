import { clsx } from 'clsx';
import { useId, useLayoutEffect, useRef, type ReactNode } from 'react';

/**
 * Modal sobre o `<dialog>` nativo aberto com `showModal()`: o navegador prende o foco
 * dentro dele, deixa o resto da página inerte e fecha com Esc ou clique fora. O campo que deve
 * receber o foco ao abrir é marcado com `data-autofocus`.
 */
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
  const dialogRef = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className={clsx('s-modal', instant && 'is-instant')}
      style={width ? { width } : undefined}
      aria-labelledby={titleId}
      // Esc ou clique no fundo (`closedby="any"`): quem decide fechar é o dono do modal,
      // que o desmonta.
      closedby="any"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <div className="s-modal-title" id={titleId}>
        {title}
      </div>
      {children}
    </dialog>
  );
}

/** Rodapé padrão dos modais: ações alinhadas à direita. */
export function ModalActions({ children }: { children: ReactNode }) {
  return <div className="flex gap-2 justify-end mt-3.5">{children}</div>;
}
