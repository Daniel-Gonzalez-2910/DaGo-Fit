import type { ButtonHTMLAttributes } from 'react';
import type { LucideIcon } from 'lucide-react';
import { classNames } from '../../utils/classNames';

interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  icon: LucideIcon;
  /** Texto accesible obligatorio, ya que el botón solo muestra un icono. */
  label: string;
  variant?: 'default' | 'danger';
}

export function IconButton({
  icon: Icon,
  label,
  variant = 'default',
  type = 'button',
  className,
  ...rest
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={classNames('icon-btn', variant === 'danger' && 'icon-btn--danger', className)}
      {...rest}
    >
      <Icon size={18} aria-hidden="true" />
    </button>
  );
}
