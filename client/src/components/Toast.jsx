import React, { useEffect } from 'react';
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from 'lucide-react';

export default function Toast({ toasts, removeToast }) {
  return (
    <div className="toast-container">
      {toasts.map(toast => (
        <ToastItem key={toast.id} toast={toast} removeToast={removeToast} />
      ))}
    </div>
  );
}

function ToastItem({ toast, removeToast }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      removeToast(toast.id);
    }, 4000);
    return () => clearTimeout(timer);
  }, [toast.id, removeToast]);

  const getIcon = () => {
    switch (toast.type) {
      case 'success':
        return <CheckCircle2 className="text-emerald" size={20} color="#10b981" />;
      case 'error':
        return <XCircle className="text-rose" size={20} color="#f43f5e" />;
      case 'warning':
        return <AlertTriangle className="text-amber" size={20} color="#f59e0b" />;
      case 'info':
      default:
        return <Info className="text-blue" size={20} color="#3b82f6" />;
    }
  };

  return (
    <div className={`toast toast-${toast.type || 'info'}`}>
      {getIcon()}
      <div style={{ flex: 1 }}>
        <p style={{ fontSize: '0.875rem', fontWeight: 500 }}>{toast.message}</p>
      </div>
      <button 
        onClick={() => removeToast(toast.id)}
        style={{ background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer' }}
      >
        <X size={16} />
      </button>
    </div>
  );
}
