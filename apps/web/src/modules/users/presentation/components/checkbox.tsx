import { clsx } from 'clsx';

type TCheckboxProps = {
  isOn: boolean;
  /** Nome lido pelo leitor de tela (a caixa só mostra um ✓). */
  label: string;
  onChange?: (isOn: boolean) => void;
};

const READ_ONLY_STYLE = { cursor: 'default' };

/** Sem `onChange`, é só leitura. */
export function Checkbox({ isOn, label, onChange }: TCheckboxProps) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={isOn}
      aria-label={label}
      aria-readonly={onChange ? undefined : true}
      className={clsx('s-checkbox', isOn && 'is-on')}
      onClick={onChange ? () => onChange(!isOn) : undefined}
      style={onChange ? undefined : READ_ONLY_STYLE}
    >
      {isOn ? '✓' : ''}
    </button>
  );
}
