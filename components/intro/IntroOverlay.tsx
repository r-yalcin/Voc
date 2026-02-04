'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, VolumeX } from 'lucide-react';
import { useAppStore, useSettingsStore } from '@/stores';
import { IntroCanvas } from './IntroCanvas';
import { prefersReducedMotion, isLowEndDevice } from '@/lib/utils';
import { Button } from '@/components/ui';

export function IntroOverlay() {
    const { introComplete, setIntroComplete } = useAppStore();
    const { soundEnabled, updateSettings } = useSettingsStore();
    const [canvasReady, setCanvasReady] = useState(false);
    const [isExiting, setIsExiting] = useState(false);
    const [isLowEnd, setIsLowEnd] = useState(false);

    const reducedMotion = prefersReducedMotion();

    // Check for low-end device
    useEffect(() => {
        isLowEndDevice().then(setIsLowEnd);
    }, []);

    // Handle enter click
    const handleEnter = useCallback(() => {
        setIsExiting(true);

        // Add delay for exit animation
        setTimeout(() => {
            setIntroComplete(true);
        }, reducedMotion ? 0 : 1000);
    }, [setIntroComplete, reducedMotion]);

    // Keyboard shortcut
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleEnter();
            }
        };

        if (!introComplete) {
            window.addEventListener('keydown', handleKeyDown);
        }

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [handleEnter, introComplete]);

    if (introComplete) return null;

    return (
        <AnimatePresence>
            {!isExiting && (
                <motion.div
                    initial={{ opacity: 1 }}
                    exit={{ opacity: 0, scale: 1.1 }}
                    transition={{
                        duration: reducedMotion ? 0 : 1,
                        ease: [0.16, 1, 0.3, 1],
                    }}
                    className="fixed inset-0 z-intro flex flex-col items-center justify-center"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Welcome to LUXICON"
                >
                    {/* Canvas background */}
                    <IntroCanvas
                        onReady={() => setCanvasReady(true)}
                        isLowEnd={isLowEnd}
                    />

                    {/* Content */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={canvasReady ? { opacity: 1, y: 0 } : {}}
                        transition={{
                            delay: reducedMotion ? 0 : 0.5,
                            duration: reducedMotion ? 0 : 0.8,
                            ease: [0.16, 1, 0.3, 1],
                        }}
                        className="relative z-10 flex flex-col items-center text-center px-6"
                    >
                        {/* Logo */}
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={canvasReady ? { opacity: 1, scale: 1 } : {}}
                            transition={{
                                delay: reducedMotion ? 0 : 0.3,
                                duration: reducedMotion ? 0 : 1,
                                ease: [0.16, 1, 0.3, 1],
                            }}
                            className="mb-8"
                        >
                            <h1 className="text-display font-bold tracking-tight gradient-text">
                                LUXICON
                            </h1>
                            <motion.div
                                initial={{ opacity: 0, width: 0 }}
                                animate={canvasReady ? { opacity: 1, width: '100%' } : {}}
                                transition={{
                                    delay: reducedMotion ? 0 : 0.8,
                                    duration: reducedMotion ? 0 : 0.6,
                                    ease: [0.16, 1, 0.3, 1],
                                }}
                                className="h-px bg-gradient-to-r from-transparent via-accent-primary to-transparent mt-4"
                            />
                        </motion.div>

                        {/* Tagline */}
                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={canvasReady ? { opacity: 1 } : {}}
                            transition={{
                                delay: reducedMotion ? 0 : 1,
                                duration: reducedMotion ? 0 : 0.6,
                            }}
                            className="text-xl text-text-secondary mb-12 tracking-wide"
                        >
                            Write it. Hear it. Own it.
                        </motion.p>

                        {/* Enter button */}
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={canvasReady ? { opacity: 1, y: 0 } : {}}
                            transition={{
                                delay: reducedMotion ? 0 : 1.3,
                                duration: reducedMotion ? 0 : 0.6,
                                ease: [0.16, 1, 0.3, 1],
                            }}
                        >
                            <Button
                                variant="primary"
                                size="lg"
                                onClick={handleEnter}
                                className="min-w-[180px] animate-pulse-glow"
                            >
                                Enter
                            </Button>
                        </motion.div>

                        {/* Keyboard hint */}
                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={canvasReady ? { opacity: 0.5 } : {}}
                            transition={{ delay: reducedMotion ? 0 : 1.8 }}
                            className="mt-6 text-sm text-text-muted"
                        >
                            Press Enter or Space
                        </motion.p>
                    </motion.div>

                    {/* Sound toggle */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: reducedMotion ? 0 : 2 }}
                        className="absolute bottom-8 right-8"
                    >
                        <Button
                            variant="ghost"
                            size="sm"
                            iconOnly
                            onClick={() => updateSettings({ soundEnabled: !soundEnabled })}
                            aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
                        >
                            {soundEnabled ? (
                                <Volume2 className="w-5 h-5" />
                            ) : (
                                <VolumeX className="w-5 h-5" />
                            )}
                        </Button>
                    </motion.div>

                    {/* Low GPU mode indicator */}
                    {isLowEnd && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: reducedMotion ? 0 : 2 }}
                            className="absolute bottom-8 left-8"
                        >
                            <span className="badge badge-warning text-xs">
                                Low GPU Mode
                            </span>
                        </motion.div>
                    )}
                </motion.div>
            )}
        </AnimatePresence>
    );
}
