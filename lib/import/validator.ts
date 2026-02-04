import { z } from 'zod';
import type { LuxiconCardJSON, LuxiconDeckJSON, ColumnMapping, ImportValidationError } from '@/types';

// Card validation schema
export const cardSchema = z.object({
    term: z.string().min(1, 'Term is required'),
    translation: z.string().min(1, 'Translation is required'),
    pronunciation: z.string().optional(),
    example: z.string().optional(),
    notes: z.string().optional(),
    tags: z.array(z.string()).optional().default([]),
});

export type ValidatedCard = z.infer<typeof cardSchema>;

// JSON deck schema
export const deckJsonSchema = z.object({
    $schema: z.string().optional(),
    version: z.string(),
    deck: z.object({
        name: z.string().min(1, 'Deck name is required'),
        description: z.string().optional(),
        languageFrom: z.string().min(1).default('en'),
        languageTo: z.string().min(1).default('de'),
    }),
    cards: z.array(cardSchema).min(1, 'At least one card is required'),
});

export type ValidatedDeckJSON = z.infer<typeof deckJsonSchema>;

// Validate JSON deck
export function validateDeckJSON(data: unknown): {
    success: boolean;
    data?: LuxiconDeckJSON;
    errors?: string[];
} {
    const result = deckJsonSchema.safeParse(data);

    if (result.success) {
        return { success: true, data: result.data as LuxiconDeckJSON };
    }

    const errors = result.error.errors.map(
        (e) => `${e.path.join('.')}: ${e.message}`
    );
    return { success: false, errors };
}

// Validate cards from CSV
export function validateCards(
    rows: Record<string, string>[],
    mapping: ColumnMapping
): {
    valid: ValidatedCard[];
    errors: ImportValidationError[];
} {
    const valid: ValidatedCard[] = [];
    const errors: ImportValidationError[] = [];

    rows.forEach((row, index) => {
        const rowNumber = index + 2; // +2 for header and 0-indexing

        // Build card object from mapping
        const cardData: Partial<LuxiconCardJSON> = {};

        if (mapping.term !== null) {
            const keys = Object.keys(row);
            cardData.term = row[keys[mapping.term]] || '';
        }

        if (mapping.translation !== null) {
            const keys = Object.keys(row);
            cardData.translation = row[keys[mapping.translation]] || '';
        }

        if (mapping.pronunciation !== null) {
            const keys = Object.keys(row);
            cardData.pronunciation = row[keys[mapping.pronunciation]] || undefined;
        }

        if (mapping.example !== null) {
            const keys = Object.keys(row);
            cardData.example = row[keys[mapping.example]] || undefined;
        }

        if (mapping.notes !== null) {
            const keys = Object.keys(row);
            cardData.notes = row[keys[mapping.notes]] || undefined;
        }

        if (mapping.tags !== null) {
            const keys = Object.keys(row);
            const tagsStr = row[keys[mapping.tags]] || '';
            cardData.tags = tagsStr
                .split(/[,;]/)
                .map((t) => t.trim())
                .filter(Boolean);
        }

        // Validate
        const result = cardSchema.safeParse(cardData);

        if (result.success) {
            valid.push(result.data);
        } else {
            result.error.errors.forEach((e) => {
                errors.push({
                    row: rowNumber,
                    column: e.path.join('.') || 'unknown',
                    message: e.message,
                });
            });
        }
    });

    return { valid, errors };
}

// Suggest column mapping based on headers
export function suggestMapping(headers: string[]): ColumnMapping {
    const mapping: ColumnMapping = {
        term: null,
        translation: null,
        pronunciation: null,
        example: null,
        notes: null,
        tags: null,
    };

    const patterns: Record<keyof ColumnMapping, RegExp[]> = {
        term: [/^term$/i, /^word$/i, /^vocabulary$/i, /^vokabel$/i, /^wort$/i, /^front$/i],
        translation: [/^translation$/i, /^meaning$/i, /^übersetzung$/i, /^bedeutung$/i, /^back$/i, /^definition$/i],
        pronunciation: [/^pronunciation$/i, /^phonetic$/i, /^ipa$/i, /^aussprache$/i],
        example: [/^example$/i, /^sentence$/i, /^beispiel$/i, /^satz$/i, /^context$/i],
        notes: [/^notes?$/i, /^comment$/i, /^notiz$/i, /^anmerkung$/i],
        tags: [/^tags?$/i, /^categor/i, /^label$/i, /^kategorie$/i],
    };

    headers.forEach((header, index) => {
        const normalizedHeader = header.trim();

        for (const [field, regexes] of Object.entries(patterns)) {
            if (mapping[field as keyof ColumnMapping] === null) {
                if (regexes.some((regex) => regex.test(normalizedHeader))) {
                    mapping[field as keyof ColumnMapping] = index;
                    break;
                }
            }
        }
    });

    // Fallback: if no term/translation found, assume first two columns
    if (mapping.term === null && headers.length >= 1) {
        mapping.term = 0;
    }
    if (mapping.translation === null && headers.length >= 2) {
        mapping.translation = 1;
    }

    return mapping;
}
