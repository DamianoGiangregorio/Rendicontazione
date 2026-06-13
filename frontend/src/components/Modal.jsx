// frontend/src/components/Modal.jsx
import { X } from 'lucide-react';
import { useEffect } from 'react';

export default function Modal({ title, onClose, children, footer }) {
  // Chiudi con Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="card w-full max-w-md mx-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="card-header">
          <h3 className="text-sm font-medium text-gray-100">{title}</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-300 transition-colors">
            <X size={16} />
          </button>
        </div>
        <div className="card-body space-y-3">{children}</div>
        {footer && (
          <div className="px-5 pb-5 pt-1 flex gap-2 justify-end">{footer}</div>
        )}
      </div>
    </div>
  );
}
