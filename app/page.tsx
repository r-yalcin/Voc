'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAppStore } from '@/stores';

export default function HomePage() {
    const router = useRouter();
    const { introComplete } = useAppStore();

    // Redirect to decks after intro
    useEffect(() => {
        if (introComplete) {
            // Small delay for transition
            const timer = setTimeout(() => {
                router.push('/decks');
            }, 100);
            return () => clearTimeout(timer);
        }
    }, [introComplete, router]);

    // Show nothing while intro is active (IntroOverlay handles display)
    // This page only handles the redirect after intro
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: introComplete ? 1 : 0 }}
            className="min-h-screen flex items-center justify-center"
        >
            {introComplete && (
                <div className="flex items-center gap-3 text-text-muted">
                    <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                        className="w-5 h-5 border-2 border-accent-primary border-t-transparent rounded-full"
                    />
                    <span>Loading...</span>
                </div>
            )}
        </motion.div>
    );
}
