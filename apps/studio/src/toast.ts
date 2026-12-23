import { create } from "zustand";

export type ToastTone = "info" | "success" | "error";
export interface ToastItem { id: number; message: string; tone: ToastTone; }
interface ToastState {
  toasts: ToastItem[];
  push: (message: string, tone?: ToastTone) => void;
  dismiss: (id: number) => void;
}
let nextId = 1;
export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  push: (message, tone = "info") => {
    const id = nextId++;
    set((state) => ({ toasts: [...state.toasts.slice(-2), { id, message, tone }] }));
    if (typeof setTimeout !== "undefined") {
      const timer = setTimeout(() => {
        set((state) => ({ toasts: state.toasts.filter((item) => item.id !== id) }));
      }, 4200);
      const maybe = timer as unknown as { unref?: () => void };
      maybe.unref?.();
    }
  },
  dismiss: (id) => set((state) => ({ toasts: state.toasts.filter((item) => item.id !== id) }))
}));
export function pushToast(message: string, tone: ToastTone = "info"): void {
  useToastStore.getState().push(message, tone);
}
