import { create } from 'zustand';

type ToastType = 'success' | 'error' | 'warning' | 'info';

interface ToastState {
  message: string;
  type: ToastType;
  isVisible: boolean;
  showToast: (message: string, type?: ToastType) => void;
  hideToast: () => void;
  showSuccess: (message: string) => void;
  showError: (message: string) => void;
}

export const useToastStore = create<ToastState>((set) => ({
  message: '',
  type: 'info',
  isVisible: false,

  showToast: (message: string, type: ToastType = 'info') => {
    set({ message, type, isVisible: true });
  },

  hideToast: () => {
    set({ isVisible: false });
  },

  showSuccess: (message: string) => {
    set({ message, type: 'success', isVisible: true });
  },

  showError: (message: string) => {
    set({ message, type: 'error', isVisible: true });
  },
}));
