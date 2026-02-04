import { create } from 'zustand';

interface AppStore {
    // Intro state
    introComplete: boolean;
    setIntroComplete: (complete: boolean) => void;

    // Loading states
    isLoading: boolean;
    setIsLoading: (loading: boolean) => void;

    // Modal states
    activeModal: string | null;
    openModal: (id: string) => void;
    closeModal: () => void;

    // Toast notifications
    toasts: Toast[];
    addToast: (toast: Omit<Toast, 'id'>) => void;
    removeToast: (id: string) => void;
}

interface Toast {
    id: string;
    type: 'success' | 'error' | 'warning' | 'info';
    title: string;
    message?: string;
    duration?: number;
}

let toastIdCounter = 0;

export const useAppStore = create<AppStore>((set, get) => ({
    introComplete: false,
    setIntroComplete: (complete) => set({ introComplete: complete }),

    isLoading: false,
    setIsLoading: (loading) => set({ isLoading: loading }),

    activeModal: null,
    openModal: (id) => set({ activeModal: id }),
    closeModal: () => set({ activeModal: null }),

    toasts: [],
    addToast: (toast) => {
        const id = `toast-${++toastIdCounter}`;
        const duration = toast.duration ?? 4000;

        set((state) => ({
            toasts: [...state.toasts.slice(-2), { ...toast, id }], // Keep max 3 toasts
        }));

        if (duration > 0) {
            setTimeout(() => {
                get().removeToast(id);
            }, duration);
        }
    },
    removeToast: (id) =>
        set((state) => ({
            toasts: state.toasts.filter((t) => t.id !== id),
        })),
}));
