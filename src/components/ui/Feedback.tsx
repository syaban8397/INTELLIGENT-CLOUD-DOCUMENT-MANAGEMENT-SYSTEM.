'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

export type ToastType = 'success' | 'error' | 'info';

interface Toast {
  id: number;
  message: string;
  type: ToastType;
}

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
}

interface ConfirmState {
  options: ConfirmOptions;
  resolve: (value: boolean) => void;
}

interface FeedbackContextValue {
  notify: (message: string, type?: ToastType) => void;
  askConfirm: (options: ConfirmOptions) => Promise<boolean>;
}

const FeedbackContext = createContext<FeedbackContextValue | undefined>(undefined);

export function useFeedback() {
  const ctx = useContext(FeedbackContext);
  if (!ctx) {
    throw new Error('useFeedback harus digunakan di dalam FeedbackProvider');
  }
  return ctx;
}

const toastIcons: Record<ToastType, typeof CheckCircle2> = {
  success: CheckCircle2,
  error: XCircle,
  info: Info,
};

const toastClasses: Record<ToastType, string> = {
  success: 'border-green-200 text-green-800',
  error: 'border-red-200 text-red-800',
  info: 'border-primary-200 text-primary-800',
};

const toastIconClasses: Record<ToastType, string> = {
  success: 'text-green-600',
  error: 'text-red-600',
  info: 'text-primary-600',
};

export function FeedbackProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [confirmState, setConfirmState] = useState<ConfirmState | null>(null);
  const idRef = useRef(0);

  const removeToast = useCallback((id: number) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const notify = useCallback((message: string, type: ToastType = 'success') => {
    const id = ++idRef.current;
    setToasts(prev => [...prev.slice(-3), { id, message, type }]);
    setTimeout(() => removeToast(id), 4500);
  }, [removeToast]);

  const askConfirm = useCallback((options: ConfirmOptions) => {
    return new Promise<boolean>((resolve) => {
      setConfirmState({ options, resolve });
    });
  }, []);

  const closeConfirm = useCallback((result: boolean) => {
    setConfirmState(prev => {
      prev?.resolve(result);
      return null;
    });
  }, []);

  useEffect(() => {
    if (!confirmState) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeConfirm(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [confirmState, closeConfirm]);

  return (
    <FeedbackContext.Provider value={{ notify, askConfirm }}>
      {children}

      <div className="pointer-events-none fixed bottom-4 right-4 z-[70] w-[min(92vw,360px)] space-y-2" aria-live="polite">
        {toasts.map((toast) => {
          const Icon = toastIcons[toast.type];
          return (
            <div
              key={toast.id}
              role={toast.type === 'error' ? 'alert' : 'status'}
              className={cn(
                'animate-slide-down pointer-events-auto flex items-start gap-2.5 rounded-xl border bg-white px-4 py-3 text-sm shadow-lift',
                toastClasses[toast.type]
              )}
            >
              <Icon className={cn('mt-0.5 h-5 w-5 flex-shrink-0', toastIconClasses[toast.type])} />
              <p className="flex-1 leading-snug">{toast.message}</p>
              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                className="icon-btn -mr-1 -mt-1 flex-shrink-0 p-1"
                aria-label="Tutup notifikasi"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>

      {confirmState && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-ink-950/60 p-4 backdrop-blur-[2px]"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeConfirm(false);
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
            aria-describedby="confirm-message"
            className="card animate-scale-in w-full max-w-md p-6"
          >
            <div className="flex items-start gap-4">
              <span
                className={cn(
                  'flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full',
                  confirmState.options.danger ? 'bg-red-50 text-red-600' : 'bg-brass-100 text-brass-700'
                )}
              >
                <AlertTriangle className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <h2 id="confirm-title" className="text-lg font-semibold text-gray-900">
                  {confirmState.options.title}
                </h2>
                <p id="confirm-message" className="mt-1 text-sm leading-relaxed text-stone-600">
                  {confirmState.options.message}
                </p>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => closeConfirm(false)}
                autoFocus
              >
                {confirmState.options.cancelLabel ?? 'Batal'}
              </button>
              <button
                type="button"
                className={confirmState.options.danger ? 'btn-danger' : 'btn-primary'}
                onClick={() => closeConfirm(true)}
              >
                {confirmState.options.confirmLabel ?? 'Ya, Lanjutkan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </FeedbackContext.Provider>
  );
}
