import React, { forwardRef } from 'react';
import './Select.css';

/**
 * Composant Select réutilisable
 * 
 * @param {Object} props
 * @param {string} props.label - Label du select
 * @param {Array} props.options - Options [{value, label}]
 * @param {string} props.value - Valeur sélectionnée
 * @param {Function} props.onChange - Callback onChange
 * @param {string} props.placeholder - Texte placeholder
 * @param {string} props.error - Message d'erreur
 * @param {boolean} props.required - Champ requis
 * @param {boolean} props.disabled - Select désactivé
 * @param {string} props.className - Classes CSS additionnelles
 */
const Select = forwardRef(({
  label,
  options = [],
  value,
  onChange,
  placeholder = 'Sélectionner...',
  error,
  required = false,
  disabled = false,
  className = '',
  ...rest
}, ref) => {
  const selectClasses = [
    'select__field',
    error && 'select__field--error',
    className,
  ].filter(Boolean).join(' ');

  return (
    <div className="select">
      {label && (
        <label className="select__label">
          {label}
          {required && <span className="select__required">*</span>}
        </label>
      )}

      <div className="select__wrapper">
        <select
          ref={ref}
          className={selectClasses}
          value={value}
          onChange={onChange}
          disabled={disabled}
          required={required}
          {...rest}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <span className="select__arrow">▼</span>
      </div>

      {error && <p className="select__error-message">{error}</p>}
    </div>
  );
});

Select.displayName = 'Select';

export default Select;