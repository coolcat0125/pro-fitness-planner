import React, { useEffect } from 'react';
import { IconClose } from './Icons';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function Modal({ open, onClose, title, children, footer }: ModalProps) {
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full sm:max-w-lg bg-dark-800 rounded-t-3xl sm:rounded-2xl border border-dark-700 max-h-[85vh] flex flex-col animate-slide-up">
        {title && (
          <div className="flex items-center justify-between p-4 border-b border-dark-700 shrink-0">
            <h2 className="text-lg font-semibold text-white">{title}</h2>
            <button onClick={onClose} className="p-2 -mr-2 text-dark-400 hover:text-white">
              <IconClose size={20} />
            </button>
          </div>
        )}
        <div className="flex-1 overflow-y-auto p-4 no-scrollbar">
          {children}
        </div>
        {footer && (
          <div className="p-4 border-t border-dark-700 shrink-0 safe-bottom">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

interface ConfirmProps {
  open: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({ open, title, message, onConfirm, onCancel }: ConfirmProps) {
  return (
    <Modal open={open} onClose={onCancel} title={title}>
      <p className="text-dark-300 text-sm mb-6">{message}</p>
      <div className="flex gap-3">
        <button className="btn-secondary flex-1" onClick={onCancel}>取消</button>
        <button className="btn-danger flex-1" onClick={onConfirm}>确认删除</button>
      </div>
    </Modal>
  );
}
