'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle, AlertCircle, AlertTriangle, Info } from 'lucide-react';
import { useAppStore } from '@/stores';
import { cn } from '@/lib/utils';

const icons = {
    success: CheckCircle,
    error: AlertCircle,
    warning: AlertTriangle,
    info: Info,
};

const colors = {
    success: 'text-accent-success',
    error: 'text-accent-error',
    warning: 'text-accent-warning',
    info: 'text-accent-primary',
};

export function ToastContainer() {
    const { toasts, removeToast } = useAppStore();

    return (
        <div
            className="fixed bottom-4 right-4 z-modal flex flex-col gap-2 pointer-events-none"
            role="region"
            aria-label="Notifications"
        >
            <AnimatePresence mode="popLayout">
                {toasts.map((toast) => {
                    const Icon = icons[toast.type];

                    return (
                        <motion.div
                            key={toast.id}
                            layout
                            initial={{ opacity: 0, x: 100, scale: 0.9 }}
                            animate={{ opacity: 1, x: 0, scale: 1 }}
                            exit={{ opacity: 0, x: 100, scale: 0.9 }}
                            transition={{
                                duration: 0.3,
                                ease: [0.16, 1, 0.3, 1],
                            }}
                            className={cn(
                                'pointer-events-auto w-80 p-4 rounded-xl shadow-lg',
                                'bg-bg-elevated border border-surface-border',
                                'backdrop-blur-lg'
                            )}
                            role="alert"
                        >
                            <div className="flex items-start gap-3">
                                <Icon className={cn('w-5 h-5 flex-shrink-0 mt-0.5', colors[toast.type])} />
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-text-primary">
                                        {toast.title}
                                    </p>
                                    {toast.message && (
                                        <p className="text-sm text-text-secondary mt-0.5">
                                            {toast.message}
                                        </p>
                                    )}
                                </div>
                                <button
                                    onClick={() => removeToast(toast.id)}
                                    className="flex-shrink-0 text-text-muted hover:text-text-primary transition-colors"
                                    aria-label="Dismiss notification"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                        </motion.div>
                    );
                })}
            </AnimatePresence>
        </div>
    );
}

// Helper hook for adding toasts
export function useToast() {
    const addToast = useAppStore((state) => state.addToast);

    return {
        success: (title: string, message?: string) =>
            addToast({ type: 'success', title, message }),
        error: (title: string, message?: string) =>
            addToast({ type: 'error', title, message }),
        warning: (title: string, message?: string) =>
            addToast({ type: 'warning', title, message }),
        info: (title: string, message?: string) =>
            addToast({ type: 'info', title, message }),
    };
}
