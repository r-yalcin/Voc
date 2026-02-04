import type { LuxiconDeckJSON } from '@/types';

// CSV template content
export const CSV_TEMPLATE = `term,translation,pronunciation,example,notes,tags
ephemeral,vorübergehend,/ɪˈfɛm(ə)rəl/,"The ephemeral beauty of cherry blossoms",From Greek 'ephemeros',adjective;advanced
ubiquitous,allgegenwärtig,/juːˈbɪkwɪtəs/,"Smartphones have become ubiquitous",,adjective;technology
serendipity,glücklicher Zufall,/ˌsɛr(ə)nˈdɪpɪti/,"Finding that book was pure serendipity",Coined by Horace Walpole,noun;positive`;

// JSON template content
export const JSON_TEMPLATE: LuxiconDeckJSON = {
    $schema: 'https://luxicon.app/schema/deck.json',
    version: '1.0',
    deck: {
        name: 'My Vocabulary Deck',
        description: 'A collection of vocabulary words',
        languageFrom: 'en',
        languageTo: 'de',
    },
    cards: [
        {
            term: 'ephemeral',
            translation: 'vorübergehend',
            pronunciation: '/ɪˈfɛm(ə)rəl/',
            example: 'The ephemeral beauty of cherry blossoms',
            notes: 'From Greek \'ephemeros\'',
            tags: ['adjective', 'advanced'],
        },
        {
            term: 'ubiquitous',
            translation: 'allgegenwärtig',
            pronunciation: '/juːˈbɪkwɪtəs/',
            example: 'Smartphones have become ubiquitous',
            tags: ['adjective', 'technology'],
        },
        {
            term: 'serendipity',
            translation: 'glücklicher Zufall',
            pronunciation: '/ˌsɛr(ə)nˈdɪpɪti/',
            example: 'Finding that book was pure serendipity',
            notes: 'Coined by Horace Walpole',
            tags: ['noun', 'positive'],
        },
    ],
};

// Download CSV template
export function downloadCSVTemplate(): void {
    const blob = new Blob([CSV_TEMPLATE], { type: 'text/csv;charset=utf-8;' });
    downloadBlob(blob, 'luxicon-template.csv');
}

// Download JSON template
export function downloadJSONTemplate(): void {
    const content = JSON.stringify(JSON_TEMPLATE, null, 2);
    const blob = new Blob([content], { type: 'application/json;charset=utf-8;' });
    downloadBlob(blob, 'luxicon-template.json');
}

// Export deck to CSV
export function exportDeckToCSV(
    deckName: string,
    cards: Array<{
        term: string;
        translation: string;
        pronunciation?: string;
        example?: string;
        notes?: string;
        tags: string[];
    }>
): void {
    const headers = ['term', 'translation', 'pronunciation', 'example', 'notes', 'tags'];

    const rows = cards.map((card) => {
        return [
            escapeCSV(card.term),
            escapeCSV(card.translation),
            escapeCSV(card.pronunciation || ''),
            escapeCSV(card.example || ''),
            escapeCSV(card.notes || ''),
            escapeCSV(card.tags.join(';')),
        ].join(',');
    });

    const content = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    downloadBlob(blob, `${sanitizeFilename(deckName)}.csv`);
}

// Export deck to JSON
export function exportDeckToJSON(
    deck: { name: string; description?: string; languageFrom: string; languageTo: string },
    cards: Array<{
        term: string;
        translation: string;
        pronunciation?: string;
        example?: string;
        notes?: string;
        tags: string[];
    }>
): void {
    const exportData: LuxiconDeckJSON = {
        $schema: 'https://luxicon.app/schema/deck.json',
        version: '1.0',
        deck: {
            name: deck.name,
            description: deck.description,
            languageFrom: deck.languageFrom,
            languageTo: deck.languageTo,
        },
        cards: cards.map((card) => ({
            term: card.term,
            translation: card.translation,
            pronunciation: card.pronunciation,
            example: card.example,
            notes: card.notes,
            tags: card.tags.length > 0 ? card.tags : undefined,
        })),
    };

    const content = JSON.stringify(exportData, null, 2);
    const blob = new Blob([content], { type: 'application/json;charset=utf-8;' });
    downloadBlob(blob, `${sanitizeFilename(deck.name)}.json`);
}

// Helper: Download blob
function downloadBlob(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// Helper: Escape CSV value
function escapeCSV(value: string): string {
    if (value.includes(',') || value.includes('"') || value.includes('\n')) {
        return `"${value.replace(/"/g, '""')}"`;
    }
    return value;
}

// Helper: Sanitize filename
function sanitizeFilename(name: string): string {
    return name
        .replace(/[^a-z0-9\s-]/gi, '')
        .replace(/\s+/g, '-')
        .toLowerCase()
        .slice(0, 50);
}
