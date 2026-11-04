import { Check } from 'lucide-react';

interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  className?: string;
  title?: string;
}

export function Checkbox({ checked, onChange, label, className = '', title }: CheckboxProps) {
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(!checked);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      e.stopPropagation();
      onChange(!checked);
    }
  };

  return (
    <div
      className={`group/checkbox flex items-center gap-2 rounded-sm text-xs font-medium text-github-text-secondary hover:text-github-text-primary cursor-pointer ${className}`}
      title={title}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      role="checkbox"
      aria-checked={checked}
      tabIndex={0}
    >
      <div
        className={`w-4 h-4 shrink-0 rounded-[4px] border flex items-center justify-center transition-colors duration-150 cursor-pointer ${
          checked
            ? 'bg-github-primary border-github-primary'
            : 'bg-github-bg-primary border-github-border-strong group-hover/checkbox:border-github-primary-fg'
        }`}
      >
        {checked && <Check size={12} strokeWidth={3} className="text-white" />}
      </div>
      {label && <span className="select-none">{label}</span>}
    </div>
  );
}
