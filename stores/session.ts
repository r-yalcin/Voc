import { create } from 'zustand';
import type { Session, LearningMode, SessionResult, Card } from '@/types';
import { generateId } from '@/lib/utils';

interface SessionStore {
    // Current session
    session: Session | null;
    cards: Card[];

    // Actions
    startSession: (deckId: string, mode: LearningMode, cards: Card[]) => void;
    endSession: () => void;

    // Navigation
    nextCard: () => void;
    prevCard: () => void;
    goToCard: (index: number) => void;

    // Results
    markComplete: (result: Omit<SessionResult, 'cardId'>) => void;

    // Getters
    getCurrentCard: () => Card | null;
    getProgress: () => { current: number; total: number; completed: number };
    isComplete: () => boolean;
}

export const useSessionStore = create<SessionStore>((set, get) => ({
    session: null,
    cards: [],

    startSession: (deckId, mode, cards) => {
        const session: Session = {
            id: generateId(),
            deckId,
            mode,
            cardIds: cards.map(c => c.id),
            currentIndex: 0,
            completedIds: [],
            results: [],
            startedAt: new Date(),
        };

        set({ session, cards });
        console.log('[Session] Started:', session.id, 'with', cards.length, 'cards');
    },

    endSession: () => {
        const { session } = get();
        if (session) {
            console.log('[Session] Ended:', session.id);
        }
        set({ session: null, cards: [] });
    },

    nextCard: () => {
        const { session, cards } = get();
        if (!session) return;

        const nextIndex = Math.min(session.currentIndex + 1, cards.length - 1);
        set({
            session: { ...session, currentIndex: nextIndex },
        });
    },

    prevCard: () => {
        const { session } = get();
        if (!session) return;

        const prevIndex = Math.max(session.currentIndex - 1, 0);
        set({
            session: { ...session, currentIndex: prevIndex },
        });
    },

    goToCard: (index) => {
        const { session, cards } = get();
        if (!session) return;

        const clampedIndex = Math.max(0, Math.min(index, cards.length - 1));
        set({
            session: { ...session, currentIndex: clampedIndex },
        });
    },

    markComplete: (result) => {
        const { session, cards } = get();
        if (!session) return;

        const currentCard = cards[session.currentIndex];
        if (!currentCard) return;

        const fullResult: SessionResult = {
            cardId: currentCard.id,
            ...result,
        };

        set({
            session: {
                ...session,
                completedIds: [...new Set([...session.completedIds, currentCard.id])],
                results: [...session.results.filter(r => r.cardId !== currentCard.id), fullResult],
            },
        });
    },

    getCurrentCard: () => {
        const { session, cards } = get();
        if (!session || cards.length === 0) return null;
        return cards[session.currentIndex] || null;
    },

    getProgress: () => {
        const { session, cards } = get();
        if (!session) return { current: 0, total: 0, completed: 0 };

        return {
            current: session.currentIndex + 1,
            total: cards.length,
            completed: session.completedIds.length,
        };
    },

    isComplete: () => {
        const { session, cards } = get();
        if (!session) return false;
        return session.completedIds.length >= cards.length;
    },
}));
