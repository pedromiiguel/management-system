import { clsx } from 'clsx';
import { useLayoutEffect, useRef } from 'react';
import { useToast } from '@presentation/utils/toast';

/**
 * O aviso é um popover para ficar na camada do topo: com um `<Modal>` aberto
 * (`showModal`), qualquer outra coisa fica por baixo do fundo do modal.
 */
export function Toaster() {
  const state = useToast();
  const toastRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = toastRef.current;
    if (!el) return;
    // Um aviso novo com um modal aberto volta para o topo (o modal pode ter aberto depois).
    if (el.matches(':popover-open') && document.querySelector('dialog:modal')) el.hidePopover();
    if (!el.matches(':popover-open')) el.showPopover();
  }, [state]);

  if (!state) return null;
  return (
    <div
      ref={toastRef}
      popover="manual"
      className={clsx(
        's-toast',
        state.tone === 'warn' && 'is-warn',
        state.tone === 'danger' && 'is-danger',
      )}
    >
      {state.message}
    </div>
  );
}
