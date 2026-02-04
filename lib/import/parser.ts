import Papa from 'papaparse';
import type { ImportColumn, ImportPreview, LuxiconDeckJSON } from '@/types';
import { suggestMapping, validateDeckJSON } from './validator';

export interface ParseResult {
    success: boolean;
    type: 'csv' | 'json';
    preview?: ImportPreview;
    deckData?: LuxiconDeckJSON;
    error?: string;
}

// Detect file type
function detectFileType(file: File): 'csv' | 'json' | 'unknown' {
    const extension = file.name.split('.').pop()?.toLowerCase();

    if (extension === 'json') return 'json';
    if (['csv', 'tsv', 'txt'].includes(extension || '')) return 'csv';

    // Check MIME type
    if (file.type === 'application/json') return 'json';
    if (file.type === 'text/csv' || file.type === 'text/tab-separated-values') return 'csv';

    return 'unknown';
}

// Parse CSV file
async function parseCSV(content: string): Promise<ParseResult> {
    return new Promise((resolve) => {
        Papa.parse<Record<string, string>>(content, {
            header: true,
            skipEmptyLines: true,
            transformHeader: (header) => header.trim(),
            complete: (results) => {
                if (results.errors.length > 0 && results.data.length === 0) {
                    resolve({
                        success: false,
                        type: 'csv',
                        error: `Parse error: ${results.errors[0].message}`,
                    });
                    return;
                }

                const headers = results.meta.fields || [];
                const rows = results.data;

                if (headers.length === 0 || rows.length === 0) {
                    resolve({
                        success: false,
                        type: 'csv',
                        error: 'File is empty or has no valid data',
                    });
                    return;
                }

                // Build column info
                const columns: ImportColumn[] = headers.map((header, index) => ({
                    index,
                    header,
                    sample: rows.slice(0, 3).map((row) => row[header] || ''),
                }));

                // Suggest mapping
                const suggestedMapping = suggestMapping(headers);

                // Build sample preview
                const sample = rows.slice(0, 5);

                resolve({
                    success: true,
                    type: 'csv',
                    preview: {
                        columns,
                        rowCount: rows.length,
                        suggestedMapping,
                        sample,
                    },
                });
            },
            error: (error: Error) => {
                resolve({
                    success: false,
                    type: 'csv',
                    error: `Parse error: ${error.message}`,
                });
            },
        });
    });
}

// Parse JSON file
async function parseJSON(content: string): Promise<ParseResult> {
    try {
        const data = JSON.parse(content);
        const validation = validateDeckJSON(data);

        if (validation.success && validation.data) {
            return {
                success: true,
                type: 'json',
                deckData: validation.data,
            };
        }

        return {
            success: false,
            type: 'json',
            error: validation.errors?.join(', ') || 'Invalid JSON format',
        };
    } catch (e) {
        return {
            success: false,
            type: 'json',
            error: `JSON parse error: ${e instanceof Error ? e.message : 'Unknown error'}`,
        };
    }
}

// Main parse function
export async function parseFile(file: File): Promise<ParseResult> {
    const fileType = detectFileType(file);

    if (fileType === 'unknown') {
        return {
            success: false,
            type: 'csv',
            error: 'Unsupported file type. Please upload a CSV, TSV, or JSON file.',
        };
    }

    const content = await file.text();

    if (fileType === 'json') {
        return parseJSON(content);
    }

    return parseCSV(content);
}

// Re-parse CSV content for final import
export async function parseCSVContent(
    content: string
): Promise<{ headers: string[]; rows: Record<string, string>[] } | null> {
    return new Promise((resolve) => {
        Papa.parse<Record<string, string>>(content, {
            header: true,
            skipEmptyLines: true,
            complete: (results) => {
                resolve({
                    headers: results.meta.fields || [],
                    rows: results.data,
                });
            },
            error: () => {
                resolve(null);
            },
        });
    });
}
