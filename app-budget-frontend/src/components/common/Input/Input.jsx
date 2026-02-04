import React, { forwardRef } from 'react';
import './Input.css';

/**
 * Composant Input réutilisable
 * 
 * @param {Object} props
 * @param {string} props.label - Label de l'input
 * @param {string} props.type - Type d'input (text, email, password, number, date, etc.)
 * @param {string} props.placeholder - Texte placeholder
 * @param {string} props.value - Valeur contrôlée
 * @param {Function} props.onChange - Callback onChange
 * @param {string} props.error - Message d'erreur
 * @param {boolean} props.required - Champ requis
 * @param {boolean} props.disabled - Input désactivé
 * @param {string} props.helperText - Texte d'aide
 * @param {React.ReactNode} props.icon - Icône (optionnelle)
 * @param {string} props.className - Classes CSS additionnelles
 */
const Input = forwardRef(({
  label,
  type = 'text',
  placeholder,
  value,
  onChange,
  error,
  required = false,
  disabled = false,
  helperText,
  icon,
  className = '',
  ...rest
}, ref) => {
  const inputClasses = [
    'input__field',
    error && 'input__field--error',
    icon && 'input__field--with-icon',
    className,
  ].filter(Boolean).join(' ');

  return (
    <div className="input">
      {label && (
        <label className="input__label">
          {label}
          {required && <span className="input__required">*</span>}
        </label>
      )}

      <div className="input__wrapper">
        {icon && <span className="input__icon">{icon}</span>}
        
        <input
          ref={ref}
          type={type}
          className={inputClasses}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          disabled={disabled}
          required={required}
          {...rest}
        />
      </div>

      {error && <p className="input__error-message">{error}</p>}
      {helperText && !error && <p className="input__helper-text">{helperText}</p>}
    </div>
  );
});

Input.displayName = 'Input';

export default Input;