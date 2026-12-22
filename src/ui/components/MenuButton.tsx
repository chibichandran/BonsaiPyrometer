import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface MenuButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  icon?: ReactNode;
  subtext?: string;
}

export function MenuButton({
  label,
  icon,
  subtext,
  disabled,
  className = '',
  ...rest
}: MenuButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      className={`menu-btn ${disabled ? 'menu-btn--disabled' : ''} ${className}`}
      aria-disabled={disabled}
      {...rest}
    >
      <span className="menu-btn__corner menu-btn__corner--tl" aria-hidden="true" />
      <span className="menu-btn__corner menu-btn__corner--br" aria-hidden="true" />
      <span className="menu-btn__content">
        {icon && (
          <span className="menu-btn__icon" aria-hidden="true">
            {icon}
          </span>
        )}
        <span className="menu-btn__text-group">
          <span className="menu-btn__label">{label}</span>
          {subtext && <span className="menu-btn__subtext">{subtext}</span>}
        </span>
      </span>
    </button>
  );
}
