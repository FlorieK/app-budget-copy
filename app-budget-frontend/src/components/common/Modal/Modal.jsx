import React, { useEffect } from 'react';
import './Modal.css';

/**
 * Composant Modal réutilisable
 * 
 * @param {Object} props
 * @param {boolean} props.isOpen - État ouvert/fermé
 * @param {Function} props.onClose - Callback de fermeture
 * @param {string} props.title - Titre du modal
 * @param {React.ReactNode} props.children - Contenu du modal
 * @param {React.ReactNode} props.footer - Pied du modal (boutons d'action)
 * @param {'sm'|'md'|'lg'|'xl'} props.size - Taille du modal
 * @param {boolean} props.closeOnOverlayClick - Fermer au clic sur l'overlay
 * @param {string} props.className - Classes CSS additionnelles
 */
const Modal = ({
  isOpen,
  onClose,
  title,
  children,
  footer,
  size = 'md',
  closeOnOverlayClick = true,
  className = '',
}) => {
  // Bloquer le scroll du body quand le modal est ouvert
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  // Fermer avec la touche Échap
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleOverlayClick = (e) => {
    if (closeOnOverlayClick && e.target === e.currentTarget) {
      onClose();
    }
  };

  const modalClasses = [
    'modal__content',
    `modal__content--${size}`,
    className,
  ].filter(Boolean).join(' ');

  return (
    <div className="modal__overlay" onClick={handleOverlayClick}>
      <div className={modalClasses}>
        {/* Header */}
        <div className="modal__header">
          {title && <h2 className="modal__title">{title}</h2>}
          <button
            className="modal__close"
            onClick={onClose}
            aria-label="Fermer"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="modal__body">
          {children}
        </div>

        {/* Footer */}
        {footer && (
          <div className="modal__footer">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

export default Modal;