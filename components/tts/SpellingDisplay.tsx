'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useTTS } from './TTSProvider';
import { cn } from '@/lib/utils';

interface SpellingDisplayProps {
    text: string;
    isActive: boolean;
    className?: string;
}

export function SpellingDisplay({ text, isActive, className }: SpellingDisplayProps) {
    const { currentLetterIndex } = useTTS();

    const letters = text.split('');

    return (
        <div className={cn('flex items-center justify-center flex-wrap gap-1', className)}>
            <AnimatePresence>
                {letters.map((letter, index) => {
                    const isCurrentLetter = isActive && index === currentLetterIndex;
                    const isSpoken = isActive && index < currentLetterIndex;

                    return (
                        <motion.span
                            key={`${index}-${letter}`}
                            initial={{ opacity: 0.3, scale: 0.9 }}
                            animate={{
                                opacity: isCurrentLetter ? 1 : isSpoken ? 0.7 : 0.4,
                                scale: isCurrentLetter ? 1.2 : 1,
                                color: isCurrentLetter
                                    ? 'var(--color-accent-primary)'
                                    : isSpoken
                                        ? 'var(--color-text-secondary)'
                                        : 'var(--color-text-muted)',
                            }}
                            transition={{
                                duration: 0.15,
                                ease: [0.16, 1, 0.3, 1],
                            }}
                            className={cn(
                                'inline-block text-3xl font-mono font-semibold',
                                letter === ' ' && 'w-4'
                            )}
                        >
                            {letter === ' ' ? '\u00A0' : letter}
                        </motion.span>
                    );
                })}
            </AnimatePresence>
        </div>
    );
}
