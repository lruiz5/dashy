"use client";

import { CircleCheck } from "lucide-react";
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";

interface Toast {
  id: number;
  message: string;
  undo?: () => void;
}

/** `toast("Saved")`, or `toast("Goal deleted", undo)` to add an Undo button. */
type ShowToast = (message: string, undo?: () => void) => void;

const ToastCtx = createContext<ShowToast>(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(1);
  const hide = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const show = useCallback<ShowToast>(
    (message, undo) => {
      const id = nextId.current++;
      setToasts((t) => [...t.slice(-2), { id, message, undo }]);
      window.setTimeout(() => hide(id), undo ? 7000 : 2800);
    },
    [hide],
  );
  return (
    <ToastCtx.Provider value={show}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed bottom-24 left-1/2 z-[70] flex w-max max-w-[92vw] -translate-x-1/2 flex-col items-center gap-2 tab:bottom-6">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pop-in flex items-center gap-2 rr-12 bg-tooltip px-3.5 py-2.5 text-md font-semibold text-tooltip-ink shadow-pop"
          >
            <CircleCheck size={16} className="shrink-0 text-[var(--accent-text-light)]" aria-hidden />
            {t.message}
            {t.undo && (
              <button
                type="button"
                onClick={() => {
                  t.undo?.();
                  hide(t.id);
                }}
                className="pointer-events-auto -my-1 -mr-1.5 ml-1 rr-8 px-2 py-1 font-bold text-[var(--accent-text-light)] hover:bg-black/10"
              >
                Undo
              </button>
            )}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}
