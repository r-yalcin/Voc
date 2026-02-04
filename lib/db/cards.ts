import { db } from './schema';
import { updateDeckCardCount } from './decks';
import type { Card } from '@/types';
import { generateId } from '@/lib/utils';

const DEFAULT_EASE_FACTOR = 2.5;
const DEFAULT_INTERVAL = 0;
const DEFAULT_REPETITIONS = 0;

export async function createCard(
    data: Omit<Card, 'id' | 'createdAt' | 'updatedAt' | 'easeFactor' | 'interval' | 'repetitions' | 'dueDate' | 'lastReviewed'>
): Promise<Card> {
    const now = new Date();
    const card: Card = {
        id: generateId(),
        ...data,
        tags: data.tags || [],
        easeFactor: DEFAULT_EASE_FACTOR,
        interval: DEFAULT_INTERVAL,
        repetitions: DEFAULT_REPETITIONS,
        dueDate: null,
        lastReviewed: null,
        createdAt: now,
        updatedAt: now,
    };

    await db.cards.add(card);
    await updateDeckCardCount(card.deckId);
    return card;
}

export async function createCards(
    cards: Omit<Card, 'id' | 'createdAt' | 'updatedAt' | 'easeFactor' | 'interval' | 'repetitions' | 'dueDate' | 'lastReviewed'>[]
): Promise<Card[]> {
    const now = new Date();
    const newCards: Card[] = cards.map(data => ({
        id: generateId(),
        ...data,
        tags: data.tags || [],
        easeFactor: DEFAULT_EASE_FACTOR,
        interval: DEFAULT_INTERVAL,
        repetitions: DEFAULT_REPETITIONS,
        dueDate: null,
        lastReviewed: null,
        createdAt: now,
        updatedAt: now,
    }));

    await db.cards.bulkAdd(newCards);

    // Update deck card counts
    const deckIds = [...new Set(cards.map(c => c.deckId))];
    for (const deckId of deckIds) {
        await updateDeckCardCount(deckId);
    }

    console.log('[DB] Created', newCards.length, 'cards');
    return newCards;
}

export async function getCard(id: string): Promise<Card | undefined> {
    return db.cards.get(id);
}

export async function getCardsByDeck(deckId: string): Promise<Card[]> {
    return db.cards.where('deckId').equals(deckId).toArray();
}

export async function getDueCards(deckId: string, limit?: number): Promise<Card[]> {
    const now = new Date();
    let query = db.cards
        .where('[deckId+dueDate]')
        .between([deckId, Dexie.minKey], [deckId, now], true, true);

    if (limit) {
        query = query.limit(limit);
    }

    return query.toArray();
}

export async function getNewCards(deckId: string, limit?: number): Promise<Card[]> {
    let cards = await db.cards
        .where('deckId')
        .equals(deckId)
        .filter(card => card.dueDate === null)
        .toArray();

    if (limit) {
        cards = cards.slice(0, limit);
    }

    return cards;
}

export async function updateCard(id: string, updates: Partial<Omit<Card, 'id' | 'deckId' | 'createdAt'>>): Promise<void> {
    await db.cards.update(id, {
        ...updates,
        updatedAt: new Date(),
    });
}

export async function updateCardSRS(
    id: string,
    srsData: Pick<Card, 'easeFactor' | 'interval' | 'repetitions' | 'dueDate' | 'lastReviewed'>
): Promise<void> {
    await db.cards.update(id, {
        ...srsData,
        updatedAt: new Date(),
    });
}

export async function deleteCard(id: string): Promise<void> {
    const card = await db.cards.get(id);
    if (card) {
        await db.cards.delete(id);
        await updateDeckCardCount(card.deckId);
        console.log('[DB] Deleted card:', id);
    }
}

export async function searchCards(deckId: string, query: string): Promise<Card[]> {
    const lowerQuery = query.toLowerCase();
    return db.cards
        .where('deckId')
        .equals(deckId)
        .filter(card =>
            card.term.toLowerCase().includes(lowerQuery) ||
            card.translation.toLowerCase().includes(lowerQuery) ||
            card.tags.some(tag => tag.toLowerCase().includes(lowerQuery))
        )
        .toArray();
}

// Need to import Dexie for minKey
import Dexie from 'dexie';
