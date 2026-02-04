import React from 'react';
import './Button.css';

/**
 * Composant Button réutilisable
 * 
 * @param {Object} props
 * @param {React.ReactNode} props.children - Contenu du bouton
 * @param {'primary'|'secondary'|'success'|'warning'|'danger'|'ghost'} props.variant - Variante de style
 * @param {'sm'|'md'|'lg'} props.size - Taille du bouton
 * @param {boolean} props.disabled - Bouton désactivé
 * @param {boolean} props.fullWidth - Bouton pleine largeur
 * @param {boolean} props.loading - État de chargement
 * @param {Function} props.onClick - Callback au clic
 * @param {string} props.type - Type du bouton (button, submit, reset)
 * @param {string} props.className - Classes CSS additionnelles
 */
const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  disabled = false,
  fullWidth = false,
  loading = false,
  onClick,
  type = 'button',
  className = '',
  ...rest
}) => {
  const buttonClasses = [
    'button',
    `button--${variant}`,
    `button--${size}`,
    fullWidth && 'button--full-width',
    loading && 'button--loading',
    className,
  ].filter(Boolean).join(' ');

  return (
    <button
      type={type}
      className={buttonClasses}
      disabled={disabled || loading}
      onClick={onClick}
      {...rest}
    >
      {loading && <span className="button__spinner"></span>}
      <span className={loading ? 'button__content--hidden' : ''}>
        {children}
      </span>
    </button>
  );
};

export default Button;