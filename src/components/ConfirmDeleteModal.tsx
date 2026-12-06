import React, { useEffect, useRef } from 'react';
import { AlertTriangle, Trash2, X } from 'lucide-react';
import { Reminder } from '../types';
import './Modal.css';

interface ConfirmDeleteModalProps {
  reminder: Reminder | null;
  onCancel: () => void;
  onConfirm: (reminder: Reminder) => void;
}

export const ConfirmDeleteModal: React.FC<ConfirmDeleteModalProps> = ({
  reminder,
  onCancel,
  onConfirm,
}) => {
  const cancelBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!reminder) return;
    const timer = window.setTimeout(() => {
      cancelBtnRef.current?.focus();
    }, 20);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [reminder, onCancel]);

  if (!reminder) return null;

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div
        className="modal-panel modal-panel-sm"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-modal-title"
        aria-describedby="delete-modal-desc"
      >
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <span
              style={{
                width: 38,
                height: 38,
                borderRadius: '12px',
                backgroundColor: 'var(--warning-bg)',
                color: 'var(--warning-text)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <AlertTriangle size={20} aria-hidden="true" />
            </span>
            <h2 id="delete-modal-title" style={{ fontSize: '1.25rem' }}>
              Delete reminder?
            </h2>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onCancel}
            aria-label="Close confirmation dialog"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <p id="delete-modal-desc" style={{ color: 'var(--text-secondary)', fontSize: '0.94rem' }}>
          Are you sure you want to delete <strong>{reminder.medicineName}</strong> ({reminder.dose})?
          This will remove it and its logged check-ins from your local demo account.
        </p>

        <div className="modal-actions">
          <button
            ref={cancelBtnRef}
            type="button"
            className="btn btn-ghost"
            onClick={onCancel}
          >
            <X size={16} aria-hidden="true" />
            <span>Keep reminder</span>
          </button>
          <button
            type="button"
            className="btn btn-danger-soft"
            onClick={() => onConfirm(reminder)}
          >
            <Trash2 size={16} aria-hidden="true" />
            <span>Yes, delete reminder</span>
          </button>
        </div>
      </div>
    </div>
  );
};
