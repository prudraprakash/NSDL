import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import './Toast.css';

export type ToastType = 'success' | 'error';

export interface ToastProps {
  message: string;
  type: ToastType;
  onClose: () => void;
  autoCloseMs?: number;
}

export const Toast: React.FC<ToastProps> = ({ message, type, onClose, autoCloseMs = 5000 }) => {
  useEffect(() => {
    if (autoCloseMs) {
      const timer = setTimeout(() => onClose(), autoCloseMs);
      return () => clearTimeout(timer);
    }
  }, [autoCloseMs, onClose]);

  return (
    <div className={`toast-container ${type}`}>
      <div className="toast-content">
        <button className="toast-icon-close" onClick={onClose}>
          <X size={20} color="#FFFFFF" strokeWidth={2} />
        </button>
        <span className="toast-message">{message}</span>
      </div>
      <button className="toast-action-close" onClick={onClose}>
        Close
      </button>
    </div>
  );
};
