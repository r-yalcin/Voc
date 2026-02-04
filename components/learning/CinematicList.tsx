'use client';

import { useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Volume2 } from 'lucide-react';
import { Button } from '@/components/ui';
import { useTTS } from '@/components/tts';
import { cn } from '@/lib/utils';
import type { Card } from '@/types';

interface CinematicListProps {
    cards: Card[];
    currentIndex: number;
    onSelect: (index: number) => void;
}

export function CinematicList({
    cards,
    currentIndex,
    onSelect,
}: CinematicListProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
    const { speak, isSpeaking } = useTTS();

    // Scroll to current item
    useEffect(() => {
        const currentItem = itemRefs.current[currentIndex];
        if (currentItem && containerRef.current) {
            currentItem.scrollIntoView({
                behavior: 'smooth',
                block: 'center',
            });
        }
    }, [currentIndex]);

    // Keyboard navigation
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
                return;
            }

            switch (e.key) {
                case 'ArrowUp':
                    e.preventDefault();
                    if (currentIndex > 0) onSelect(currentIndex - 1);
                    break;
                case 'ArrowDown':
                    e.preventDefault();
                    if (currentIndex < cards.length - 1) onSelect(currentIndex + 1);
                    break;
                case ' ':
                    e.preventDefault();
                    speak(cards[currentIndex].term);
                    break;
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [currentIndex, cards, onSelect, speak]);

    return (
        <div
            ref={containerRef}
            className="w-full max-w-2xl mx-auto h-[70vh] overflow-y-auto px-4"
            style={{
                scrollSnapType: 'y mandatory',
                scrollPaddingTop: '30vh',
                scrollPaddingBottom: '30vh',
            }}
        >
            {/* Spacer for centering first item */}
            <div className="h-[30vh]" />

            {cards.map((card, index) => {
                const isActive = index === currentIndex;

                return (
                    <motion.div
                        key={card.id}
                        ref={(el) => { itemRefs.current[index] = el; }}
                        initial={{ opacity: 0.4, scale: 0.95 }}
                        animate={{
                            opacity: isActive ? 1 : 0.4,
                            scale: isActive ? 1 : 0.95,
                        }}
                        transition={{
                            duration: 0.3,
                            ease: [0.16, 1, 0.3, 1],
                        }}
                        onClick={() => onSelect(index)}
                        className={cn(
                            'relative p-6 mb-4 rounded-xl cursor-pointer',
                            'transition-all duration-300',
                            'scroll-snap-align-center',
                            isActive
                                ? 'bg-bg-elevated border-2 border-accent-primary/50 shadow-lg'
                                : 'bg-surface-glass border border-surface-border hover:bg-surface-glass-hover'
                        )}
                        style={{ scrollSnapAlign: 'center' }}
                    >
                        {/* Spotlight glow */}
                        {isActive && (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="absolute inset-0 -z-10 rounded-xl spotlight"
                            />
                        )}

                        <div className="flex items-start justify-between gap-4">
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-3 mb-2">
                                    <span className="text-xs text-text-muted tabular-nums">
                                        {index + 1}
                                    </span>
                                    <h3
                                        className={cn(
                                            'font-semibold truncate',
                                            isActive ? 'text-xl text-text-primary' : 'text-lg text-text-secondary'
                                        )}
                                    >
                                        {card.term}
                                    </h3>
                                    {card.pronunciation && isActive && (
                                        <span className="text-sm text-text-tertiary font-mono">
                                            {card.pronunciation}
                                        </span>
                                    )}
                                </div>

                                <p
                                    className={cn(
                                        'truncate',
                                        isActive ? 'text-base text-text-secondary' : 'text-sm text-text-tertiary'
                                    )}
                                >
                                    {card.translation}
                                </p>

                                {isActive && card.example && (
                                    <motion.p
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        transition={{ delay: 0.1 }}
                                        className="mt-3 text-sm text-text-muted italic line-clamp-2"
                                    >
                                        "{card.example}"
                                    </motion.p>
                                )}
                            </div>

                            {isActive && (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.8 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: 0.1 }}
                                >
                                    <Button
                                        variant="secondary"
                                        size="sm"
                                        iconOnly
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            speak(card.term);
                                        }}
                                        className={isSpeaking ? 'glow-primary' : ''}
                                    >
                                        <Volume2 className="w-4 h-4" />
                                    </Button>
                                </motion.div>
                            )}
                        </div>

                        {/* Tags */}
                        {isActive && card.tags.length > 0 && (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.2 }}
                                className="flex flex-wrap gap-2 mt-3"
                            >
                                {card.tags.map((tag) => (
                                    <span key={tag} className="badge badge-primary text-xs">
                                        {tag}
                                    </span>
                                ))}
                            </motion.div>
                        )}
                    </motion.div>
                );
            })}

            {/* Spacer for centering last item */}
            <div className="h-[30vh]" />
        </div>
    );
}
