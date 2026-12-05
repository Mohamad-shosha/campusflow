import { FC, ReactNode } from 'react';
import { X } from 'lucide-react';
import { useDialog } from '@/shared/hooks/useDialog';

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string | undefined;
  /** Accessible name when the dialog has no visible title. */
  ariaLabel?: string | undefined;
  children: ReactNode;
  maxWidth?: string | undefined;
  testId?: string | undefined;
}

export const Modal: FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  ariaLabel,
  children,
  maxWidth = '520px',
  testId = 'fbsu-modal',
}) => {
  const dialog = useDialog(title ?? ariaLabel ?? '', onClose, isOpen);

  if (!isOpen) return null;

  return (
    <div
      className="modal-overlay open"
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
      data-testid={testId}
      {...dialog}
    >
      <div className="modal-content-box" style={{ maxWidth, position: 'relative' }}>
        <button
          className="modal-close-btn"
          onClick={onClose}
          type="button"
          aria-label="Close modal"
          data-testid={`${testId}-close`}
        >
          <X size={16} />
        </button>

        {title && (
          <h3
            style={{
              fontSize: '1.25rem',
              fontWeight: 800,
              color: 'var(--text-main)',
              marginBottom: '1rem',
              textAlign: 'center',
            }}
          >
            {title}
          </h3>
        )}

        {children}
      </div>
    </div>
  );
};
