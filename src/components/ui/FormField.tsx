import type { ReactNode } from 'react';
import { classNames } from '../../utils/classNames';

interface FormFieldProps {
  label: string;
  htmlFor: string;
  error?: string;
  optional?: boolean;
  className?: string;
  children: ReactNode;
}

/** Etiqueta + control + mensaje de error. El id del error es `${htmlFor}-error`. */
export function FormField({ label, htmlFor, error, optional, className, children }: FormFieldProps) {
  return (
    <div className={classNames('field', error && 'field--error', className)}>
      <label className="field__label" htmlFor={htmlFor}>
        {label}
        {optional && <span className="field__optional"> (opcional)</span>}
      </label>
      {children}
      {error && (
        <p className="field__error" id={`${htmlFor}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}
