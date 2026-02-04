// Core type definitions for LUXICON

export interface Deck {
    id: string;
    name: string;
    description?: string;
    languageFrom: string;
    languageTo: string;
    createdAt: Date;
    updatedAt: Date;
    cardCount: number;
}

export interface Card {
    id: string;
    deckId: string;
    term: string;
    translation: string;
    pronunciation?: string;
    example?: string;
    notes?: string;
    tags: string[];
    // SRS fields (SM-2 algorithm)
    easeFactor: number; // Default: 2.5
    interval: number; // Days until next review
    repetitions: number; // Times correctly recalled
    dueDate: Date | null;
    lastReviewed: Date | null;
    // Tracking
    createdAt: Date;
    updatedAt: Date;
}

export interface Session {
    id: string;
    deckId: string;
    mode: LearningMode;
    cardIds: string[];
    currentIndex: number;
    completedIds: string[];
    results: SessionResult[];
    startedAt: Date;
    completedAt?: Date;
}

export interface SessionResult {
    cardId: string;
    correct: boolean;
    responseTime: number; // milliseconds
    attempts: number;
    score?: number; // For CopyPad mode
}

export type LearningMode = 'focus' | 'list' | 'copypad' | 'listening';

export interface TTSSettings {
    voice: string | null;
    rate: number; // 0.1 - 2
    pitch: number; // 0 - 2
    volume: number; // 0 - 1
}

export interface AppSettings {
    theme: 'dark' | 'light' | 'system';
    reducedMotion: boolean;
    lowGpuMode: boolean;
    soundEnabled: boolean;
    tts: TTSSettings;
    defaultLanguageFrom: string;
    defaultLanguageTo: string;
}

// Import types
export interface ImportColumn {
    index: number;
    header: string;
    sample: string[];
}

export interface ColumnMapping {
    term: number | null;
    translation: number | null;
    pronunciation: number | null;
    example: number | null;
    notes: number | null;
    tags: number | null;
}

export interface ImportValidationError {
    row: number;
    column: string;
    message: string;
}

export interface ImportPreview {
    columns: ImportColumn[];
    rowCount: number;
    suggestedMapping: ColumnMapping;
    sample: Record<string, string>[];
}

// JSON import format
export interface LuxiconDeckJSON {
    $schema?: string;
    version: string;
    deck: {
        name: string;
        description?: string;
        languageFrom: string;
        languageTo: string;
    };
    cards: LuxiconCardJSON[];
}

export interface LuxiconCardJSON {
    term: string;
    translation: string;
    pronunciation?: string;
    example?: string;
    notes?: string;
    tags?: string[];
}

// SM-2 Algorithm types
export interface SM2Input {
    quality: number; // 0-5 rating
    easeFactor: number;
    interval: number;
    repetitions: number;
}

export interface SM2Output {
    easeFactor: number;
    interval: number;
    repetitions: number;
    nextReviewDate: Date;
}

// Component props
export interface FocusCardProps {
    card: Card;
    onNext: () => void;
    onPrev: () => void;
    onSpeak: (text: string) => void;
    onSpell: (text: string) => void;
    onMarkDifficult: () => void;
    progress: { current: number; total: number };
    deckName: string;
}

export interface CopyPadResult {
    input: string;
    target: string;
    score: number; // 0-100
    errors: CopyPadError[];
}

export interface CopyPadError {
    position: number;
    expected: string;
    actual: string;
    type: 'missing' | 'extra' | 'wrong';
}
