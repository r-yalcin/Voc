import Dexie, { type EntityTable } from 'dexie';
import type { Deck, Card, Session } from '@/types';

// Extend Dexie with typed tables
class LuxiconDatabase extends Dexie {
    decks!: EntityTable<Deck, 'id'>;
    cards!: EntityTable<Card, 'id'>;
    sessions!: EntityTable<Session, 'id'>;

    constructor() {
        super('luxicon');

        this.version(1).stores({
            decks: 'id, name, createdAt, updatedAt',
            cards: 'id, deckId, term, translation, dueDate, [deckId+dueDate]',
            sessions: 'id, deckId, startedAt, completedAt',
        });
    }
}

export const db = new LuxiconDatabase();

// Initialize database
export async function initDatabase(): Promise<void> {
    try {
        await db.open();
        console.log('[DB] Database initialized');
    } catch (error) {
        console.error('[DB] Failed to initialize database:', error);
        throw error;
    }
}

// Clear all data (for testing/reset)
export async function clearDatabase(): Promise<void> {
    await db.transaction('rw', [db.decks, db.cards, db.sessions], async () => {
        await db.decks.clear();
        await db.cards.clear();
        await db.sessions.clear();
    });
    console.log('[DB] Database cleared');
}
