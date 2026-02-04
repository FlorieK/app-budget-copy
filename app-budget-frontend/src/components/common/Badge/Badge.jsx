import React from 'react';
import './Badge.css';

/**
 * Composant Badge réutilisable
 * 
 * @param {Object} props
 * @param {React.ReactNode} props.children - Contenu du badge
 * @param {'success'|'warning'|'danger'|'info'|'primary'|'secondary'} props.variant - Variante de couleur
 * @param {'sm'|'md'|'lg'} props.size - Taille du badge
 * @param {boolean} props.rounded - Badge arrondi (pilule)
 * @param {string} props.className - Classes CSS additionnelles
 */
const Badge = ({
  children,
  variant = 'primary',
  size = 'md',
  rounded = false,
  className = '',
}) => {
  const badgeClasses = [
    'badge',
    `badge--${variant}`,
    `badge--${size}`,
    rounded && 'badge--rounded',
    className,
  ].filter(Boolean).join(' ');

  return (
    <span className={badgeClasses}>
      {children}
    </span>
  );
};

export default Badge;