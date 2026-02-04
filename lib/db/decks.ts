import { db } from './schema';
import type { Deck } from '@/types';
import { generateId } from '@/lib/utils';

export async function createDeck(data: Omit<Deck, 'id' | 'createdAt' | 'updatedAt' | 'cardCount'>): Promise<Deck> {
    const now = new Date();
    const deck: Deck = {
        id: generateId(),
        ...data,
        cardCount: 0,
        createdAt: now,
        updatedAt: now,
    };

    await db.decks.add(deck);
    console.log('[DB] Created deck:', deck.id);
    return deck;
}

export async function getDeck(id: string): Promise<Deck | undefined> {
    return db.decks.get(id);
}

export async function getAllDecks(): Promise<Deck[]> {
    return db.decks.orderBy('updatedAt').reverse().toArray();
}

export async function updateDeck(id: string, updates: Partial<Omit<Deck, 'id' | 'createdAt'>>): Promise<void> {
    await db.decks.update(id, {
        ...updates,
        updatedAt: new Date(),
    });
    console.log('[DB] Updated deck:', id);
}

export async function deleteDeck(id: string): Promise<void> {
    await db.transaction('rw', [db.decks, db.cards], async () => {
        await db.cards.where('deckId').equals(id).delete();
        await db.decks.delete(id);
    });
    console.log('[DB] Deleted deck and cards:', id);
}

export async function updateDeckCardCount(deckId: string): Promise<void> {
    const count = await db.cards.where('deckId').equals(deckId).count();
    await db.decks.update(deckId, { cardCount: count, updatedAt: new Date() });
}
