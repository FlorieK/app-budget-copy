import React from 'react';
import './Card.css';

/**
 * Composant Card réutilisable
 * 
 * @param {Object} props
 * @param {React.ReactNode} props.children - Contenu de la carte
 * @param {string} props.title - Titre de la carte (optionnel)
 * @param {React.ReactNode} props.footer - Pied de la carte (optionnel)
 * @param {React.ReactNode} props.actions - Actions de la carte (optionnel)
 * @param {boolean} props.hoverable - Effet hover
 * @param {boolean} props.padding - Applique le padding (défaut: true)
 * @param {string} props.className - Classes CSS additionnelles
 */
const Card = ({
  children,
  title,
  footer,
  actions,
  hoverable = false,
  padding = true,
  className = '',
  ...rest
}) => {
  const cardClasses = [
    'card',
    hoverable && 'card--hoverable',
    !padding && 'card--no-padding',
    className,
  ].filter(Boolean).join(' ');

  return (
    <div className={cardClasses} {...rest}>
      {(title || actions) && (
        <div className="card__header">
          {title && <h3 className="card__title">{title}</h3>}
          {actions && <div className="card__actions">{actions}</div>}
        </div>
      )}
      
      <div className="card__body">
        {children}
      </div>

      {footer && (
        <div className="card__footer">
          {footer}
        </div>
      )}
    </div>
  );
};

export default Card;