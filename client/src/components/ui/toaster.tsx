// Toast notifications powered by emilkowalski/sonner (13.6k★ on GitHub).
// Keeps the exact same ToastProvider + useToast() signature across the entire app.
import { createContext, useCallback, useContext, type ReactNode } from 'react';
import { Toaster, toast as sonnerToast } from 'sonner';

type ToastKind = 'success' | 'error';
const ToastContext = createContext<(text: string, kind?: ToastKind) => void>(() => undefined);

export function ToastProvider({ children }: { children: ReactNode }) {
  const push = useCallback((text: string, kind: ToastKind = 'success') => {
    if (kind === 'error') {
      sonnerToast.error(text);
    } else {
      sonnerToast.success(text);
    }
  }, []);

  return (
    <ToastContext.Provider value={push}>
      {children}
      <Toaster
        position="bottom-right"
        richColors
        closeButton
        toastOptions={{
          className: 'font-sans text-sm shadow-lg',
        }}
      />
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
