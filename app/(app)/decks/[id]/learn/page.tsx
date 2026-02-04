'use client';

import { useState, useEffect, useCallback, useRef, use } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { X, CheckCircle } from 'lucide-react';
import { Button, useToast } from '@/components/ui';
import { FocusCard, CinematicList, CopyPad, ListeningMode } from '@/components/learning';
import { getDeck, getCardsByDeck, updateCardSRS } from '@/lib/db';
import { useSessionStore } from '@/stores';
import { calculateSM2, feedbackToQuality } from '@/lib/srs/sm2';
import { shuffle } from '@/lib/utils';
import type { Deck, Card, LearningMode, CopyPadResult } from '@/types';

interface PageProps {
    params: Promise<{ id: string }>;
}

export default function LearnPage({ params }: PageProps) {
    const { id } = use(params);
    const router = useRouter();
    const searchParams = useSearchParams();
    const mode = (searchParams.get('mode') as LearningMode) || 'focus';

    const [deck, setDeck] = useState<Deck | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isComplete, setIsComplete] = useState(false);
    const [isSpelling, setIsSpelling] = useState(false);
    const toast = useToast();
    const hasInitialized = useRef(false);

    const {
        session,
        cards,
        startSession,
        endSession,
        nextCard,
        prevCard,
        goToCard,
        markComplete,
        getCurrentCard,
        getProgress,
    } = useSessionStore();

    // Load deck and start session
    useEffect(() => {
        // Prevent double initialization in React strict mode
        if (hasInitialized.current) return;
        hasInitialized.current = true;

        async function load() {
            try {
                const [deckData, cardsData] = await Promise.all([
                    getDeck(id),
                    getCardsByDeck(id),
                ]);

                if (!deckData || cardsData.length === 0) {
                    toast.error('Deck not found or empty');
                    router.push('/decks');
                    return;
                }

                setDeck(deckData);

                // Shuffle and start session
                const shuffledCards = shuffle(cardsData);
                startSession(id, mode, shuffledCards);
            } catch (error) {
                console.error('Failed to load deck:', error);
                toast.error('Failed to start session');
                router.push('/decks');
            } finally {
                setIsLoading(false);
            }
        }

        load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id, mode]);

    // Handle card completion with SRS
    const handleCardComplete = useCallback(
        async (quality: 'again' | 'hard' | 'good' | 'easy') => {
            const card = getCurrentCard();
            if (!card) return;

            const q = feedbackToQuality(quality);
            const srsResult = calculateSM2({
                quality: q,
                easeFactor: card.easeFactor,
                interval: card.interval,
                repetitions: card.repetitions,
            });

            // Update card in database
            await updateCardSRS(card.id, {
                easeFactor: srsResult.easeFactor,
                interval: srsResult.interval,
                repetitions: srsResult.repetitions,
                dueDate: srsResult.nextReviewDate,
                lastReviewed: new Date(),
            });

            markComplete({
                correct: q >= 3,
                responseTime: 0,
                attempts: 1,
            });

            // Check if complete
            const progress = getProgress();
            if (progress.current >= progress.total) {
                setIsComplete(true);
            } else {
                nextCard();
            }
        },
        [getCurrentCard, markComplete, getProgress, nextCard]
    );

    // Handle CopyPad/Listening completion
    const handleModeComplete = useCallback(
        async (result: CopyPadResult) => {
            const quality = result.score >= 90 ? 'easy' : result.score >= 70 ? 'good' : result.score >= 50 ? 'hard' : 'again';
            await handleCardComplete(quality);
        },
        [handleCardComplete]
    );

    // Handle skip
    const handleSkip = useCallback(() => {
        const progress = getProgress();
        if (progress.current >= progress.total) {
            setIsComplete(true);
        } else {
            nextCard();
        }
    }, [getProgress, nextCard]);

    // Mark difficult
    const handleMarkDifficult = useCallback(async () => {
        await handleCardComplete('hard');
        toast.info('Marked as difficult');
    }, [handleCardComplete, toast]);

    // Exit session
    const handleExit = () => {
        endSession();
        router.push(`/decks/${id}`);
    };

    // Complete session
    const handleFinish = () => {
        endSession();
        toast.success('Session complete!');
        router.push(`/decks/${id}`);
    };

    if (isLoading || !session || !deck) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    className="w-8 h-8 border-2 border-accent-primary border-t-transparent rounded-full"
                />
            </div>
        );
    }

    const currentCard = getCurrentCard();
    const progress = getProgress();

    // Session complete screen
    if (isComplete) {
        return (
            <div className="min-h-screen flex items-center justify-center p-8">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center max-w-md"
                >
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.2, type: 'spring' }}
                        className="w-20 h-20 mx-auto mb-6 rounded-full bg-accent-success/20 flex items-center justify-center"
                    >
                        <CheckCircle className="w-10 h-10 text-accent-success" />
                    </motion.div>
                    <h1 className="text-heading-2 font-bold text-text-primary mb-4">
                        Session Complete!
                    </h1>
                    <p className="text-lg text-text-secondary mb-8">
                        You reviewed {progress.completed} cards in this session.
                    </p>
                    <div className="flex items-center justify-center gap-4">
                        <Button variant="secondary" onClick={() => router.push('/decks')}>
                            Back to Decks
                        </Button>
                        <Button variant="primary" onClick={handleFinish}>
                            Finish
                        </Button>
                    </div>
                </motion.div>
            </div>
        );
    }

    if (!currentCard) return null;

    return (
        <div className="min-h-screen flex flex-col">
            {/* Header */}
            <header className="sticky top-0 z-sticky w-full py-4 px-6 bg-bg-primary/80 backdrop-blur-lg border-b border-surface-border">
                <div className="max-w-4xl mx-auto flex items-center justify-between">
                    <div>
                        <h1 className="text-lg font-semibold text-text-primary">
                            {deck.name}
                        </h1>
                        <p className="text-sm text-text-muted">
                            {mode.charAt(0).toUpperCase() + mode.slice(1)} Mode
                        </p>
                    </div>

                    {/* Progress bar */}
                    <div className="flex-1 max-w-xs mx-8">
                        <div className="flex items-center justify-between text-xs text-text-muted mb-1">
                            <span>Progress</span>
                            <span>{progress.current} / {progress.total}</span>
                        </div>
                        <div className="h-2 bg-surface-glass rounded-full overflow-hidden">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${(progress.current / progress.total) * 100}%` }}
                                className="h-full bg-accent-primary rounded-full"
                            />
                        </div>
                    </div>

                    <Button variant="ghost" size="sm" iconOnly onClick={handleExit}>
                        <X className="w-5 h-5" />
                    </Button>
                </div>
            </header>

            {/* Content */}
            <main className="flex-1 flex items-center justify-center py-8">
                {mode === 'focus' && (
                    <FocusCard
                        card={currentCard}
                        onNext={() => handleCardComplete('good')}
                        onPrev={prevCard}
                        onMarkDifficult={handleMarkDifficult}
                        progress={progress}
                        deckName={deck.name}
                        hasPrev={progress.current > 1}
                        hasNext={progress.current < progress.total}
                        isSpelling={isSpelling}
                        setIsSpelling={setIsSpelling}
                    />
                )}

                {mode === 'list' && (
                    <CinematicList
                        cards={cards}
                        currentIndex={session.currentIndex}
                        onSelect={goToCard}
                    />
                )}

                {mode === 'copypad' && (
                    <CopyPad
                        card={currentCard}
                        onComplete={handleModeComplete}
                        onSkip={handleSkip}
                        showGhostText={true}
                    />
                )}

                {mode === 'listening' && (
                    <ListeningMode
                        card={currentCard}
                        onComplete={handleModeComplete}
                        onSkip={handleSkip}
                    />
                )}
            </main>
        </div>
    );
}
