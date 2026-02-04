'use client';

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, X, RotateCcw, Volume2 } from 'lucide-react';
import { Button } from '@/components/ui';
import { useTTS } from '@/components/tts';
import { similarityScore } from '@/lib/utils';
import { cn } from '@/lib/utils';
import type { Card, CopyPadResult, CopyPadError } from '@/types';

interface CopyPadProps {
    card: Card;
    onComplete: (result: CopyPadResult) => void;
    onSkip: () => void;
    showGhostText: boolean;
}

export function CopyPad({ card, onComplete, onSkip, showGhostText }: CopyPadProps) {
    const [input, setInput] = useState('');
    const [result, setResult] = useState<CopyPadResult | null>(null);
    const [attempts, setAttempts] = useState(0);
    const inputRef = useRef<HTMLTextAreaElement>(null);
    const { speak, isSpeaking } = useTTS();

    // Focus input on mount
    useEffect(() => {
        inputRef.current?.focus();
    }, [card.id]);

    // Reset on card change
    useEffect(() => {
        setInput('');
        setResult(null);
        setAttempts(0);
    }, [card.id]);

    // Check answer
    const handleCheck = useCallback(() => {
        const score = similarityScore(input.trim(), card.term);
        const errors = findErrors(input.trim(), card.term);

        const newResult: CopyPadResult = {
            input: input.trim(),
            target: card.term,
            score,
            errors,
        };

        setResult(newResult);
        setAttempts((a) => a + 1);

        if (score === 100) {
            setTimeout(() => {
                onComplete(newResult);
            }, 1000);
        }
    }, [input, card.term, onComplete]);

    // Retry
    const handleRetry = useCallback(() => {
        setInput('');
        setResult(null);
        inputRef.current?.focus();
    }, []);

    // Handle Enter key
    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            if (result) {
                if (result.score === 100) {
                    onComplete(result);
                } else {
                    handleRetry();
                }
            } else {
                handleCheck();
            }
        }
    };

    return (
        <div className="w-full max-w-4xl mx-auto px-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Left: Term display */}
                <div className="flex flex-col">
                    <div className="p-6 rounded-xl bg-bg-elevated border border-surface-border">
                        <div className="flex items-start justify-between mb-4">
                            <h2 className="text-heading-2 font-bold text-text-primary">
                                {card.term}
                            </h2>
                            <Button
                                variant="ghost"
                                size="sm"
                                iconOnly
                                onClick={() => speak(card.term)}
                                className={isSpeaking ? 'glow-primary' : ''}
                            >
                                <Volume2 className="w-4 h-4" />
                            </Button>
                        </div>

                        {card.pronunciation && (
                            <p className="text-lg text-text-tertiary font-mono mb-4">
                                {card.pronunciation}
                            </p>
                        )}

                        <p className="text-xl text-text-secondary mb-4">
                            {card.translation}
                        </p>

                        {card.example && (
                            <div className="p-3 rounded-lg bg-surface-glass border border-surface-border">
                                <p className="text-sm text-text-muted italic">
                                    "{card.example}"
                                </p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Right: Input area */}
                <div className="flex flex-col">
                    <div
                        className={cn(
                            'relative flex-1 p-6 rounded-xl border-2 transition-colors',
                            'bg-bg-elevated',
                            result
                                ? result.score === 100
                                    ? 'border-accent-success'
                                    : 'border-accent-error'
                                : 'border-surface-border focus-within:border-accent-primary'
                        )}
                    >
                        {/* Ghost text */}
                        {showGhostText && !result && (
                            <div
                                className="absolute inset-6 pointer-events-none select-none"
                                aria-hidden="true"
                            >
                                <span className="text-2xl font-mono text-text-muted/10 whitespace-pre-wrap break-words">
                                    {card.term}
                                </span>
                            </div>
                        )}

                        {/* Text area with lined paper look */}
                        <div
                            className="relative min-h-[200px]"
                            style={{
                                backgroundImage: `repeating-linear-gradient(
                  transparent,
                  transparent 31px,
                  var(--color-surface-border) 31px,
                  var(--color-surface-border) 32px
                )`,
                                backgroundPosition: '0 0',
                            }}
                        >
                            <textarea
                                ref={inputRef}
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={handleKeyDown}
                                disabled={!!result}
                                placeholder="Type the term here..."
                                className={cn(
                                    'w-full h-full min-h-[200px] resize-none',
                                    'bg-transparent border-none outline-none',
                                    'text-2xl font-mono text-text-primary',
                                    'placeholder:text-text-muted/30',
                                    'leading-8'
                                )}
                                aria-label="Type the vocabulary term"
                            />
                        </div>

                        {/* Result display */}
                        <AnimatePresence>
                            {result && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0 }}
                                    className="mt-4 pt-4 border-t border-surface-border"
                                >
                                    <div className="flex items-center justify-between mb-3">
                                        <div className="flex items-center gap-2">
                                            {result.score === 100 ? (
                                                <>
                                                    <Check className="w-5 h-5 text-accent-success" />
                                                    <span className="font-semibold text-accent-success">
                                                        Perfect!
                                                    </span>
                                                </>
                                            ) : (
                                                <>
                                                    <X className="w-5 h-5 text-accent-error" />
                                                    <span className="font-semibold text-accent-error">
                                                        Not quite right
                                                    </span>
                                                </>
                                            )}
                                        </div>
                                        <span className="text-lg font-bold tabular-nums">
                                            {result.score}%
                                        </span>
                                    </div>

                                    {/* Show correct answer with diff */}
                                    {result.score < 100 && (
                                        <div className="p-3 rounded-lg bg-surface-glass">
                                            <p className="text-sm text-text-muted mb-2">
                                                Correct answer:
                                            </p>
                                            <p className="text-xl font-mono text-text-primary">
                                                {highlightDiff(result.input, result.target)}
                                            </p>
                                        </div>
                                    )}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-between mt-4">
                        <Button variant="ghost" onClick={onSkip}>
                            Skip
                        </Button>
                        <div className="flex items-center gap-3">
                            {result && result.score < 100 && (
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
                                    disabled={!input.trim()}
                                    leftIcon={<Check className="w-4 h-4" />}
                                >
                                    Check
                                </Button>
                            )}
                            {result?.score === 100 && (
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

                    {/* Attempts counter */}
                    {attempts > 0 && (
                        <p className="mt-3 text-sm text-text-muted text-center">
                            Attempts: {attempts}
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}

// Find character differences
function findErrors(input: string, target: string): CopyPadError[] {
    const errors: CopyPadError[] = [];
    const maxLen = Math.max(input.length, target.length);

    for (let i = 0; i < maxLen; i++) {
        const inputChar = input[i] || '';
        const targetChar = target[i] || '';

        if (inputChar !== targetChar) {
            if (!inputChar) {
                errors.push({ position: i, expected: targetChar, actual: '', type: 'missing' });
            } else if (!targetChar) {
                errors.push({ position: i, expected: '', actual: inputChar, type: 'extra' });
            } else {
                errors.push({ position: i, expected: targetChar, actual: inputChar, type: 'wrong' });
            }
        }
    }

    return errors;
}

// Highlight differences in target
function highlightDiff(input: string, target: string): React.ReactNode {
    const elements: React.ReactNode[] = [];
    const maxLen = Math.max(input.length, target.length);

    for (let i = 0; i < target.length; i++) {
        const inputChar = input[i] || '';
        const targetChar = target[i];
        const isWrong = inputChar.toLowerCase() !== targetChar.toLowerCase();

        elements.push(
            <span
                key={i}
                className={cn(
                    isWrong && 'text-accent-error underline underline-offset-4'
                )}
            >
                {targetChar}
            </span>
        );
    }

    return <>{elements}</>;
}
