'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, Check, X, RotateCcw, Ear } from 'lucide-react';
import { Button, Input } from '@/components/ui';
import { useTTS } from '@/components/tts';
import { similarityScore, cn } from '@/lib/utils';
import type { Card, CopyPadResult } from '@/types';

interface ListeningModeProps {
    card: Card;
    onComplete: (result: CopyPadResult) => void;
    onSkip: () => void;
}

export function ListeningMode({ card, onComplete, onSkip }: ListeningModeProps) {
    const [input, setInput] = useState('');
    const [hasPlayed, setHasPlayed] = useState(false);
    const [revealed, setRevealed] = useState(false);
    const [result, setResult] = useState<CopyPadResult | null>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const { speak, isSpeaking, isSupported } = useTTS();

    // Reset on card change
    useEffect(() => {
        setInput('');
        setHasPlayed(false);
        setRevealed(false);
        setResult(null);
    }, [card.id]);

    // Play audio on mount (after a short delay)
    useEffect(() => {
        if (isSupported && !hasPlayed) {
            const timer = setTimeout(() => {
                speak(card.term);
                setHasPlayed(true);
            }, 500);
            return () => clearTimeout(timer);
        }
    }, [card.id, isSupported, speak, card.term, hasPlayed]);

    // Focus input after speaking
    useEffect(() => {
        if (hasPlayed && !isSpeaking) {
            inputRef.current?.focus();
        }
    }, [hasPlayed, isSpeaking]);

    // Play audio
    const handlePlay = useCallback(() => {
        speak(card.term);
        setHasPlayed(true);
    }, [speak, card.term]);

    // Check answer
    const handleCheck = useCallback(() => {
        const score = similarityScore(input.trim(), card.term);

        const newResult: CopyPadResult = {
            input: input.trim(),
            target: card.term,
            score,
            errors: [],
        };

        setResult(newResult);
        setRevealed(true);

        if (score >= 80) {
            setTimeout(() => {
                onComplete(newResult);
            }, 1500);
        }
    }, [input, card.term, onComplete]);

    // Retry
    const handleRetry = useCallback(() => {
        setInput('');
        setResult(null);
        setRevealed(false);
        inputRef.current?.focus();
    }, []);

    // Handle Enter key
    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            if (result) {
                if (result.score >= 80) {
                    onComplete(result);
                } else {
                    handleRetry();
                }
            } else if (input.trim()) {
                handleCheck();
            }
        }
    };

    if (!isSupported) {
        return (
            <div className="max-w-md mx-auto p-6 rounded-xl bg-accent-warning/10 border border-accent-warning/20">
                <p className="text-center text-accent-warning">
                    Listening mode requires text-to-speech support, which is not available in your browser.
                </p>
                <Button variant="secondary" onClick={onSkip} className="mt-4 w-full">
                    Skip to Next Mode
                </Button>
            </div>
        );
    }

    return (
        <div className="w-full max-w-xl mx-auto px-4">
            {/* Audio prompt */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center mb-8"
            >
                <div
                    className={cn(
                        'inline-flex items-center justify-center w-24 h-24 rounded-full mb-6',
                        'bg-accent-primary/10 border-2 border-accent-primary/20',
                        isSpeaking && 'animate-pulse-glow'
                    )}
                >
                    <Ear className="w-10 h-10 text-accent-primary" />
                </div>

                <p className="text-xl text-text-secondary mb-4">
                    Listen and type what you hear
                </p>

                <Button
                    variant="secondary"
                    size="lg"
                    onClick={handlePlay}
                    disabled={isSpeaking}
                    leftIcon={<Volume2 className="w-5 h-5" />}
                    className={isSpeaking ? 'glow-primary' : ''}
                >
                    {isSpeaking ? 'Playing...' : hasPlayed ? 'Play Again' : 'Play Audio'}
                </Button>
            </motion.div>

            {/* Input */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: hasPlayed ? 1 : 0.5 }}
                className="mb-6"
            >
                <Input
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    disabled={!hasPlayed || !!result}
                    placeholder="Type what you heard..."
                    className="text-xl text-center"
                    aria-label="Type the word you heard"
                />
            </motion.div>

            {/* Result */}
            <AnimatePresence>
                {revealed && result && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className={cn(
                            'p-6 rounded-xl border-2 mb-6',
                            result.score >= 80
                                ? 'bg-accent-success/10 border-accent-success/30'
                                : 'bg-accent-error/10 border-accent-error/30'
                        )}
                    >
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-2">
                                {result.score >= 80 ? (
                                    <>
                                        <Check className="w-6 h-6 text-accent-success" />
                                        <span className="text-lg font-semibold text-accent-success">
                                            {result.score === 100 ? 'Perfect!' : 'Good enough!'}
                                        </span>
                                    </>
                                ) : (
                                    <>
                                        <X className="w-6 h-6 text-accent-error" />
                                        <span className="text-lg font-semibold text-accent-error">
                                            Not quite
                                        </span>
                                    </>
                                )}
                            </div>
                            <span className="text-2xl font-bold tabular-nums">
                                {result.score}%
                            </span>
                        </div>

                        <div className="space-y-2">
                            <div>
                                <span className="text-sm text-text-muted">Correct answer:</span>
                                <p className="text-xl font-semibold text-text-primary">
                                    {card.term}
                                </p>
                            </div>
                            {result.score < 100 && (
                                <div>
                                    <span className="text-sm text-text-muted">You typed:</span>
                                    <p className="text-xl text-text-secondary">
                                        {result.input || '(empty)'}
                                    </p>
                                </div>
                            )}
                            <div>
                                <span className="text-sm text-text-muted">Translation:</span>
                                <p className="text-lg text-text-secondary">
                                    {card.translation}
                                </p>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Actions */}
            <div className="flex items-center justify-between">
                <Button variant="ghost" onClick={onSkip}>
                    Skip
                </Button>
                <div className="flex items-center gap-3">
                    {result && result.score < 80 && (
                        <Button
                            variant="secondary"
                            onClick={handleRetry}
                            leftIcon={<RotateCcw className="w-4 h-4" />}
                        >
                            Try Again
                        </Button>
                    )}
                    {!result && (
                        <Button
                            variant="primary"
                            onClick={handleCheck}
                            disabled={!input.trim() || !hasPlayed}
                            leftIcon={<Check className="w-4 h-4" />}
                        >
                            Check
                        </Button>
                    )}
                    {result && result.score >= 80 && (
                        <Button
                            variant="primary"
                            onClick={() => onComplete(result)}
                            leftIcon={<Check className="w-4 h-4" />}
                        >
                            Continue
                        </Button>
                    )}
                </div>
            </div>
        </div>
    );
}
