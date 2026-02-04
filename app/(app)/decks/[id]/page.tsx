'use client';

import { useState, useEffect, use } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
    ChevronLeft,
    Play,
    BookOpen,
    List,
    Keyboard,
    Headphones,
    Settings,
} from 'lucide-react';
import { Button, Card, useToast } from '@/components/ui';
import { getDeck, getCardsByDeck } from '@/lib/db';
import type { Deck, Card as CardType, LearningMode } from '@/types';

interface PageProps {
    params: Promise<{ id: string }>;
}

const LEARNING_MODES: Array<{
    id: LearningMode;
    name: string;
    description: string;
    icon: typeof BookOpen;
}> = [
        {
            id: 'focus',
            name: 'Focus Cards',
            description: 'One card at a time with full details',
            icon: BookOpen,
        },
        {
            id: 'list',
            name: 'Cinematic List',
            description: 'Scrollable list with spotlight effect',
            icon: List,
        },
        {
            id: 'copypad',
            name: 'Copy Training',
            description: 'Practice by typing the term',
            icon: Keyboard,
        },
        {
            id: 'listening',
            name: 'Listening Mode',
            description: 'Listen and type what you hear',
            icon: Headphones,
        },
    ];

export default function DeckPage({ params }: PageProps) {
    const { id } = use(params);
    const router = useRouter();
    const [deck, setDeck] = useState<Deck | null>(null);
    const [cards, setCards] = useState<CardType[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedMode, setSelectedMode] = useState<LearningMode>('focus');
    const toast = useToast();

    // Load deck and cards
    useEffect(() => {
        async function load() {
            try {
                const [deckData, cardsData] = await Promise.all([
                    getDeck(id),
                    getCardsByDeck(id),
                ]);

                if (!deckData) {
                    toast.error('Deck not found');
                    router.push('/decks');
                    return;
                }

                setDeck(deckData);
                setCards(cardsData);
            } catch (error) {
                console.error('Failed to load deck:', error);
                toast.error('Failed to load deck');
                router.push('/decks');
            } finally {
                setIsLoading(false);
            }
        }

        load();
    }, [id, router, toast]);

    // Start learning session
    const handleStart = () => {
        if (cards.length === 0) {
            toast.warning('No cards in this deck');
            return;
        }

        router.push(`/decks/${id}/learn?mode=${selectedMode}`);
    };

    if (isLoading) {
        return (
            <div className="container-app flex items-center justify-center min-h-[60vh]">
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    className="w-8 h-8 border-2 border-accent-primary border-t-transparent rounded-full"
                />
            </div>
        );
    }

    if (!deck) return null;

    return (
        <div className="container-app">
            {/* Back link */}
            <Link
                href="/decks"
                className="inline-flex items-center gap-1 text-sm text-text-secondary hover:text-text-primary mb-6"
            >
                <ChevronLeft className="w-4 h-4" />
                Back to Decks
            </Link>

            {/* Deck header */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-8"
            >
                <h1 className="text-heading-1 font-bold text-text-primary mb-2">
                    {deck.name}
                </h1>
                {deck.description && (
                    <p className="text-lg text-text-secondary mb-4">{deck.description}</p>
                )}
                <div className="flex flex-wrap items-center gap-4 text-sm text-text-muted">
                    <span>{deck.cardCount} cards</span>
                    <span>•</span>
                    <span>
                        {deck.languageFrom} → {deck.languageTo}
                    </span>
                </div>
            </motion.div>

            {/* Mode selection */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="mb-8"
            >
                <h2 className="text-xl font-semibold text-text-primary mb-4">
                    Choose Learning Mode
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {LEARNING_MODES.map((mode) => {
                        const Icon = mode.icon;
                        const isSelected = selectedMode === mode.id;

                        return (
                            <button
                                key={mode.id}
                                onClick={() => setSelectedMode(mode.id)}
                                className={`
                  p-4 rounded-xl border-2 text-left transition-all
                  ${isSelected
                                        ? 'border-accent-primary bg-accent-primary/10'
                                        : 'border-surface-border bg-surface-glass hover:bg-surface-glass-hover hover:border-text-muted'
                                    }
                `}
                            >
                                <Icon
                                    className={`w-6 h-6 mb-3 ${isSelected ? 'text-accent-primary' : 'text-text-muted'
                                        }`}
                                />
                                <h3 className="font-semibold text-text-primary mb-1">
                                    {mode.name}
                                </h3>
                                <p className="text-sm text-text-secondary">{mode.description}</p>
                            </button>
                        );
                    })}
                </div>
            </motion.div>

            {/* Start button */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="flex items-center gap-4"
            >
                <Button
                    variant="primary"
                    size="lg"
                    onClick={handleStart}
                    leftIcon={<Play className="w-5 h-5" />}
                    className="min-w-[200px]"
                >
                    Start Learning
                </Button>
                <Button
                    variant="ghost"
                    size="lg"
                    leftIcon={<Settings className="w-5 h-5" />}
                >
                    Deck Settings
                </Button>
            </motion.div>

            {/* Quick stats */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4"
            >
                <Card className="text-center">
                    <p className="text-3xl font-bold text-accent-primary">
                        {cards.filter((c) => c.dueDate === null).length}
                    </p>
                    <p className="text-sm text-text-muted">New Cards</p>
                </Card>
                <Card className="text-center">
                    <p className="text-3xl font-bold text-accent-success">
                        {cards.filter((c) => c.repetitions > 0).length}
                    </p>
                    <p className="text-sm text-text-muted">Learning</p>
                </Card>
                <Card className="text-center">
                    <p className="text-3xl font-bold text-accent-secondary">
                        {
                            cards.filter(
                                (c) => c.dueDate && c.dueDate <= new Date()
                            ).length
                        }
                    </p>
                    <p className="text-sm text-text-muted">Due Today</p>
                </Card>
                <Card className="text-center">
                    <p className="text-3xl font-bold text-text-secondary">
                        {deck.cardCount}
                    </p>
                    <p className="text-sm text-text-muted">Total Cards</p>
                </Card>
            </motion.div>
        </div>
    );
}
