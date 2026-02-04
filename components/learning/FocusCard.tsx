'use client';

import { useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ChevronLeft,
    ChevronRight,
    Volume2,
    BookOpen,
    RotateCcw,
    Flag,
} from 'lucide-react';
import { Button } from '@/components/ui';
import { useTTS, SpellingDisplay } from '@/components/tts';
import { cn } from '@/lib/utils';
import type { Card } from '@/types';

interface FocusCardProps {
    card: Card;
    onNext: () => void;
    onPrev: () => void;
    onMarkDifficult: () => void;
    progress: { current: number; total: number };
    deckName: string;
    hasPrev: boolean;
    hasNext: boolean;
    isSpelling: boolean;
    setIsSpelling: (v: boolean) => void;
}

export function FocusCard({
    card,
    onNext,
    onPrev,
    onMarkDifficult,
    progress,
    deckName,
    hasPrev,
    hasNext,
    isSpelling,
    setIsSpelling,
}: FocusCardProps) {
    const { speak, spell, stop, isSpeaking } = useTTS();

    // Keyboard shortcuts
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            // Don't capture if input is focused
            if (
                e.target instanceof HTMLInputElement ||
                e.target instanceof HTMLTextAreaElement
            ) {
                return;
            }

            switch (e.key) {
                case 'ArrowRight':
                case 'n':
                    e.preventDefault();
                    onNext();
                    break;
                case 'ArrowLeft':
                case 'p':
                    e.preventDefault();
                    onPrev();
                    break;
                case ' ':
                    e.preventDefault();
                    handleSpeak();
                    break;
                case 's':
                    e.preventDefault();
                    handleSpell();
                    break;
                case 'r':
                    e.preventDefault();
                    handleRepeat();
                    break;
                case 'd':
                    e.preventDefault();
                    onMarkDifficult();
                    break;
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [card, onNext, onPrev, onMarkDifficult]);

    // Speak term
    const handleSpeak = useCallback(() => {
        stop();
        setIsSpelling(false);
        speak(card.term);
    }, [speak, stop, card.term, setIsSpelling]);

    // Spell term
    const handleSpell = useCallback(() => {
        stop();
        setIsSpelling(true);
        spell(card.term);
    }, [spell, stop, card.term, setIsSpelling]);

    // Repeat (speak translation)
    const handleRepeat = useCallback(() => {
        stop();
        setIsSpelling(false);
        speak(card.translation);
    }, [speak, stop, card.translation, setIsSpelling]);

    // Stop on card change
    useEffect(() => {
        stop();
        setIsSpelling(false);
    }, [card.id, stop, setIsSpelling]);

    return (
        <div className="flex flex-col items-center w-full max-w-2xl mx-auto px-4">
            {/* Header */}
            <div className="w-full flex items-center justify-between mb-8">
                <span className="text-sm text-text-secondary">{deckName}</span>
                <span className="text-sm text-text-muted tabular-nums">
                    {progress.current} / {progress.total}
                </span>
            </div>

            {/* Card */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={card.id}
                    initial={{ opacity: 0, x: 100, scale: 0.95 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: -100, scale: 0.95, filter: 'blur(4px)' }}
                    transition={{
                        duration: 0.4,
                        ease: [0.16, 1, 0.3, 1],
                    }}
                    className={cn(
                        'w-full p-8 rounded-2xl',
                        'bg-bg-elevated border border-surface-border',
                        'shadow-lg',
                        isSpeaking && 'glow-primary'
                    )}
                >
                    {/* Spelling display or Term */}
                    {isSpelling && isSpeaking ? (
                        <div className="mb-6">
                            <SpellingDisplay
                                text={card.term}
                                isActive={isSpelling}
                                className="py-8"
                            />
                        </div>
                    ) : (
                        <div className="text-center mb-6">
                            <h2 className="text-heading-1 font-bold text-text-primary mb-2">
                                {card.term}
                            </h2>
                            {card.pronunciation && (
                                <p className="text-lg text-text-tertiary font-mono">
                                    {card.pronunciation}
                                </p>
                            )}
                        </div>
                    )}

                    {/* Translation */}
                    <div className="text-center mb-6">
                        <p className="text-heading-3 text-text-secondary">
                            {card.translation}
                        </p>
                    </div>

                    {/* Example */}
                    {card.example && (
                        <div className="p-4 rounded-lg bg-surface-glass border border-surface-border">
                            <p className="text-base text-text-secondary italic">
                                "{card.example}"
                            </p>
                        </div>
                    )}

                    {/* Notes */}
                    {card.notes && (
                        <p className="mt-4 text-sm text-text-muted text-center">
                            {card.notes}
                        </p>
                    )}

                    {/* Tags */}
                    {card.tags.length > 0 && (
                        <div className="flex flex-wrap justify-center gap-2 mt-6">
                            {card.tags.map((tag) => (
                                <span key={tag} className="badge badge-primary">
                                    {tag}
                                </span>
                            ))}
                        </div>
                    )}
                </motion.div>
            </AnimatePresence>

            {/* Quick actions */}
            <div className="flex items-center justify-center gap-3 mt-8">
                <Button
                    variant="secondary"
                    size="md"
                    iconOnly
                    onClick={handleSpeak}
                    aria-label="Speak term"
                    title="Speak (Space)"
                >
                    <Volume2 className="w-5 h-5" />
                </Button>
                <Button
                    variant="secondary"
                    size="md"
                    iconOnly
                    onClick={handleSpell}
                    aria-label="Spell term"
                    title="Spell (S)"
                >
                    <BookOpen className="w-5 h-5" />
                </Button>
                <Button
                    variant="secondary"
                    size="md"
                    iconOnly
                    onClick={handleRepeat}
                    aria-label="Speak translation"
                    title="Repeat translation (R)"
                >
                    <RotateCcw className="w-5 h-5" />
                </Button>
                <Button
                    variant="ghost"
                    size="md"
                    iconOnly
                    onClick={onMarkDifficult}
                    aria-label="Mark as difficult"
                    title="Mark difficult (D)"
                >
                    <Flag className="w-5 h-5" />
                </Button>
            </div>

            {/* Navigation */}
            <div className="flex items-center justify-between w-full mt-8">
                <Button
                    variant="ghost"
                    size="lg"
                    onClick={onPrev}
                    disabled={!hasPrev}
                    leftIcon={<ChevronLeft className="w-5 h-5" />}
                >
                    Previous
                </Button>
                <Button
                    variant="primary"
                    size="lg"
                    onClick={onNext}
                    disabled={!hasNext}
                    rightIcon={<ChevronRight className="w-5 h-5" />}
                >
                    Next
                </Button>
            </div>

            {/* Keyboard hints */}
            <div className="mt-6 text-center">
                <p className="text-xs text-text-muted">
                    ←/→ Navigate • Space Speak • S Spell • R Repeat • D Difficult
                </p>
            </div>
        </div>
    );
}
